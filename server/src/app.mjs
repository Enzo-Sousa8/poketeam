import { randomUUID } from "node:crypto";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { openDatabase } from "./database.mjs";
import { hashPassword, verifyPassword, issueSession, tokenHash } from "./auth.mjs";
import { catalogue, pokemon, pokemonIds } from "./catalogue.mjs";
import { defaultCorsOrigins, defaultDatabasePath } from "./config.mjs";

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function validation(message) {
  throw new ApiError(400, "VALIDATION_ERROR", message);
}

function readCredentials(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    validation("Informe email e senha em um objeto JSON.");
  }
  if (typeof body.email !== "string" || typeof body.password !== "string") {
    validation("Email e senha devem ser textos.");
  }
  const email = body.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    validation("Informe um email válido.");
  }
  const { password } = body;
  if (password.length < 8 || password.length > 128 || Buffer.byteLength(password, "utf8") > 512) {
    validation("A senha deve ter entre 8 e 128 caracteres (até 512 bytes).");
  }
  return { email, password };
}

function readMembers(body) {
  const members = body?.members;
  if (!Array.isArray(members) || members.length !== 6 || !members.every((id) => pokemonIds.has(id))) {
    validation("O time deve conter exatamente seis Pokémon válidos do catálogo.");
  }
  return members;
}

function readName(value, { label, min, max }) {
  if (typeof value !== "string") validation(`${label} deve ser um texto.`);
  const name = value.trim();
  if (name.length < min || name.length > max || /[\u0000-\u001f\u007f]/.test(name)) {
    validation(`${label} deve ter entre ${min} e ${max} caracteres, sem caracteres de controle.`);
  }
  return name;
}

function readTeamName(body, fallback = "Meu time") {
  return Object.hasOwn(body, "name")
    ? readName(body.name, { label: "O nome do time", min: 1, max: 60 })
    : fallback;
}

function readDisplayName(value) {
  return readName(value, { label: "O nome do treinador", min: 2, max: 40 });
}

function serializeTeam(row) {
  return { id: row.id, name: row.name, members: JSON.parse(row.members) };
}

/**
 * Cria uma API independente. Testes podem injetar databasePath, now, sessionTtlMs
 * e desativar limites com authRateLimitMax: 0 / rateLimitMax: 0.
 * Feche o HTTP listener antes de close(). db é exposto para migrações/testes.
 */
export function createApp({
  databasePath = defaultDatabasePath,
  corsOrigins = defaultCorsOrigins,
  now = () => Date.now(),
  sessionTtlMs = 7 * 24 * 60 * 60 * 1000,
  authRateLimitMax = 20,
  rateLimitMax = 300,
} = {}) {
  if (!Number.isFinite(sessionTtlMs) || sessionTtlMs <= 0) {
    throw new Error("sessionTtlMs deve ser positivo.");
  }
  const db = openDatabase(databasePath);
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin)) return callback(null, true);
      callback(new ApiError(403, "ORIGIN_NOT_ALLOWED", "Origem não permitida pela API."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
  }));
  const limitHandler = (_req, res) => res.status(429).json({
    error: { code: "RATE_LIMITED", message: "Muitas tentativas. Aguarde e tente novamente." },
  });
  if (rateLimitMax > 0) app.use("/api", rateLimit({
    windowMs: 60 * 1000, limit: rateLimitMax,
    standardHeaders: "draft-8", legacyHeaders: false, handler: limitHandler,
  }));
  app.use(express.json({ limit: "16kb", strict: true }));
  if (authRateLimitMax > 0) {
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, limit: authRateLimitMax,
      standardHeaders: "draft-8", legacyHeaders: false, handler: limitHandler,
    });
    app.use(["/api/auth/register", "/api/auth/login"], authLimiter);
  }

  const authenticate = (req, _res, next) => {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(req.get("Authorization") || "");
    if (!match) throw new ApiError(401, "UNAUTHORIZED", "Entre na sua conta para continuar.");
    const hash = tokenHash(match[1]);
    const session = db.prepare(`
      SELECT users.id, users.email, users.display_name AS displayName, sessions.expires_at
      FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ?
    `).get(hash);
    if (!session || session.expires_at <= now()) {
      if (session) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hash);
      throw new ApiError(401, "UNAUTHORIZED", "Sessão inválida ou expirada. Entre novamente.");
    }
    req.user = { id: session.id, email: session.email, displayName: session.displayName };
    req.tokenHash = hash;
    next();
  };

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.post("/api/auth/register", async (req, res) => {
    const { email, password } = readCredentials(req.body);
    const displayName = Object.hasOwn(req.body, "displayName")
      ? readDisplayName(req.body.displayName)
      : "Treinador";
    if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
      throw new ApiError(409, "EMAIL_IN_USE", "Este email já possui uma conta.");
    }
    const { salt, hash } = await hashPassword(password);
    // Revalida depois do hash assíncrono para impedir corrida entre cadastros.
    if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
      throw new ApiError(409, "EMAIL_IN_USE", "Este email já possui uma conta.");
    }
    const user = { id: randomUUID(), email, displayName };
    db.prepare("INSERT INTO users (id, email, display_name, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(user.id, email, displayName, salt, hash, now());
    res.status(201).json(issueSession(db, user, now(), sessionTtlMs));
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = readCredentials(req.body);
    const user = db.prepare("SELECT id, email, display_name AS displayName, password_salt, password_hash FROM users WHERE email = ?").get(email);
    if (!await verifyPassword(password, user)) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Email ou senha incorretos.");
    }
    res.json(issueSession(db, user, now(), sessionTtlMs));
  });

  app.get("/api/auth/me", authenticate, (req, res) => res.json({ user: req.user }));
  app.patch("/api/auth/me", authenticate, (req, res) => {
    const displayName = readDisplayName(req.body?.displayName);
    db.prepare("UPDATE users SET display_name = ? WHERE id = ?").run(displayName, req.user.id);
    res.json({ user: { ...req.user, displayName } });
  });
  app.post("/api/auth/logout", authenticate, (req, res) => {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(req.tokenHash);
    res.status(204).end();
  });

  app.get("/api/pokemon", (req, res) => {
    const q = req.query.q ?? "";
    if (typeof q !== "string" || q.length > 100) validation("A pesquisa deve ser um texto de até 100 caracteres.");
    const query = q.trim().toLowerCase();
    res.json({ pokemon: pokemon.filter(({ id, name }) => id.includes(query) || name.toLowerCase().includes(query)) });
  });
  app.get("/api/catalogue", (_req, res) => res.json(catalogue));

  app.get("/api/teams", authenticate, (req, res) => {
    const rows = db.prepare("SELECT id, name, members FROM teams WHERE user_id = ? ORDER BY created_at DESC, rowid DESC").all(req.user.id);
    res.json({ teams: rows.map(serializeTeam) });
  });
  app.post("/api/teams", authenticate, (req, res) => {
    const members = readMembers(req.body);
    const name = readTeamName(req.body);
    const team = { id: randomUUID(), name, members };
    db.prepare("INSERT INTO teams (id, user_id, name, members, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(team.id, req.user.id, name, JSON.stringify(members), now());
    res.status(201).json({ team });
  });
  const findTeam = (req) => {
    const team = db.prepare("SELECT id, name, members FROM teams WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
    if (!team) throw new ApiError(404, "TEAM_NOT_FOUND", "Time não encontrado.");
    return serializeTeam(team);
  };
  app.get("/api/teams/:id", authenticate, (req, res) => res.json({ team: findTeam(req) }));
  app.put("/api/teams/:id", authenticate, (req, res) => {
    const team = findTeam(req);
    const members = readMembers(req.body);
    const name = readTeamName(req.body, team.name);
    db.prepare("UPDATE teams SET name = ?, members = ? WHERE id = ? AND user_id = ?")
      .run(name, JSON.stringify(members), team.id, req.user.id);
    res.json({ team: { ...team, name, members } });
  });
  app.delete("/api/teams/:id", authenticate, (req, res) => {
    findTeam(req);
    db.prepare("DELETE FROM teams WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.status(204).end();
  });

  app.use((_req, _res, next) => next(new ApiError(404, "NOT_FOUND", "Rota não encontrada.")));
  app.use((error, _req, res, _next) => {
    if (error instanceof URIError && error.status === 400) {
      return res.status(400).json({ error: { code: "INVALID_URL", message: "Endereço inválido." } });
    }
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ error: { code: "INVALID_JSON", message: "Envie um JSON válido." } });
    }
    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE", message: "O corpo da requisição excede o limite de 16 KB." } });
    }
    if (error instanceof ApiError) {
      return res.status(error.status).json({ error: { code: error.code, message: error.message } });
    }
    console.error("Falha interna na API:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Não foi possível concluir a operação." } });
  });
  let closed = false;
  return {
    app,
    db,
    close() {
      if (!closed) {
        closed = true;
        db.close();
      }
    },
  };
}
