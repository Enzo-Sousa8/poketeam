import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../src/app.mjs";
import { hashPassword, tokenHash } from "../src/auth.mjs";

const password = "PokeTeam!2026";
const members = ["landorus", "incineroar", "tornadus", "machamp", "buzzwole", "rillaboom"];

async function start(databasePath, options = {}) {
  const backend = createApp({ databasePath, authRateLimitMax: 0, rateLimitMax: 0, ...options });
  const server = backend.app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/api`;
  return {
    ...backend,
    async stop() {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
      backend.close();
    },
    async request(path, { method = "GET", token, body, raw, headers = {} } = {}) {
      const response = await fetch(`${base}${path}`, {
        method,
        headers: {
          ...(body !== undefined || raw !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
      });
      const text = await response.text();
      return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null };
    },
  };
}

async function fixture(t, options) {
  const directory = await mkdtemp(join(tmpdir(), "poketeam-api-"));
  const backend = await start(join(directory, "test.sqlite"), options);
  t.after(async () => {
    await backend.stop();
    await rm(directory, { recursive: true, force: true });
  });
  return backend;
}

async function register(backend, email = "trainer@example.com", displayName) {
  const response = await backend.request("/auth/register", {
    method: "POST", body: { email, password, ...(displayName === undefined ? {} : { displayName }) },
  });
  assert.equal(response.status, 201);
  assert.equal(typeof response.body.token, "string");
  return response.body;
}

function error(response, status, code) {
  assert.equal(response.status, status);
  assert.equal(response.body.error.code, code);
  assert.equal(typeof response.body.error.message, "string");
  assert.ok(response.body.error.message.length > 0);
}

test("health, catalogue and Pokémon search are public and match supported species", async (t) => {
  const backend = await fixture(t);
  const health = await backend.request("/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.status, "ok");
  const pokemon = await backend.request("/pokemon");
  assert.equal(pokemon.status, 200);
  assert.equal(pokemon.body.pokemon.length, 9);
  const validIds = new Set(pokemon.body.pokemon.map((entry) => entry.id));
  const catalogue = await backend.request("/catalogue");
  assert.equal(catalogue.status, 200);
  assert.equal(catalogue.body.popular.length, 3);
  assert.equal(catalogue.body.antiMeta.length, 2);
  for (const team of [...catalogue.body.popular, ...catalogue.body.antiMeta]) {
    assert.equal(typeof team.name, "string");
    assert.ok(team.name.length > 0);
    assert.equal(team.members.length, 6);
    assert.equal(new Set(team.members).size, 6);
    assert.ok(team.members.every((id) => validIds.has(id)));
  }
  assert.equal(new Set([...catalogue.body.popular, ...catalogue.body.antiMeta]
    .map((team) => [...team.members].sort().join(","))).size, 5);
  const search = await backend.request("/pokemon?q=GENG");
  assert.deepEqual(search.body.pokemon, [{ id: "gengar", name: "Gengar" }]);
  assert.deepEqual((await backend.request("/pokemon?q=not-a-pokemon")).body.pokemon, []);
  error(await backend.request(`/pokemon?q=${"a".repeat(101)}`), 400, "VALIDATION_ERROR");
});

test("register normalizes email, starts with no teams and never exposes password data", async (t) => {
  const backend = await fixture(t);
  const session = await register(backend, "  TRAINER@Example.COM  ");
  assert.equal(session.user.email, "trainer@example.com");
  assert.equal(typeof session.user.id, "string");
  assert.deepEqual(Object.keys(session.user).sort(), ["displayName", "email", "id"]);
  assert.equal(session.user.displayName, "Treinador");
  assert.ok(Number.isFinite(Date.parse(session.expiresAt)));
  const profile = await backend.request("/auth/me", { token: session.token });
  assert.equal(profile.status, 200);
  assert.deepEqual(profile.body.user, session.user);
  const teams = await backend.request("/teams", { token: session.token });
  assert.deepEqual(teams.body, { teams: [] });
  error(await backend.request("/auth/register", {
    method: "POST", body: { email: "Trainer@example.com", password },
  }), 409, "EMAIL_IN_USE");
});

test("registration rejects invalid emails, weak passwords and invalid body types", async (t) => {
  const backend = await fixture(t);
  for (const body of [
    { email: "not-an-email", password },
    { email: "trainer@example.com", password: "short" },
    { email: "trainer@example.com", password: "x".repeat(129) },
    { email: 42, password },
    { email: "trainer@example.com", password: null },
    {},
  ]) {
    error(await backend.request("/auth/register", { method: "POST", body }), 400, "VALIDATION_ERROR");
  }
});

test("login authenticates a real password and returns the same generic failure for unknown users", async (t) => {
  const backend = await fixture(t);
  const session = await register(backend);
  const login = await backend.request("/auth/login", {
    method: "POST", body: { email: "TRAINER@example.com", password },
  });
  assert.equal(login.status, 200);
  assert.deepEqual(login.body.user, session.user);
  assert.notEqual(login.body.token, session.token);
  const wrongPassword = await backend.request("/auth/login", {
    method: "POST", body: { email: "trainer@example.com", password: "WrongPassword!" },
  });
  const unknownUser = await backend.request("/auth/login", {
    method: "POST", body: { email: "unknown@example.com", password },
  });
  error(wrongPassword, 401, "INVALID_CREDENTIALS");
  assert.deepEqual(unknownUser.body, wrongPassword.body);
  assert.equal(unknownUser.status, wrongPassword.status);
});

test("private routes require a session and logout revokes only the current token", async (t) => {
  const backend = await fixture(t);
  for (const path of ["/auth/me", "/teams", "/teams/no-such-team"]) {
    error(await backend.request(path), 401, "UNAUTHORIZED");
    error(await backend.request(path, { token: "invalid-session" }), 401, "UNAUTHORIZED");
  }
  const session = await register(backend);
  const login = await backend.request("/auth/login", {
    method: "POST", body: { email: session.user.email, password },
  });
  assert.equal((await backend.request("/auth/logout", {
    method: "POST", token: session.token,
  })).status, 204);
  error(await backend.request("/auth/me", { token: session.token }), 401, "UNAUTHORIZED");
  assert.equal((await backend.request("/auth/me", { token: login.body.token })).status, 200);
});

test("expired sessions are refused without waiting for real time to pass", async (t) => {
  let currentTime = Date.now();
  const backend = await fixture(t, { now: () => currentTime, sessionTtlMs: 1000 });
  const session = await register(backend);
  assert.equal((await backend.request("/auth/me", { token: session.token })).status, 200);
  currentTime += 1001;
  error(await backend.request("/auth/me", { token: session.token }), 401, "UNAUTHORIZED");
});

test("teams can be created, fetched, reordered, listed and deleted", async (t) => {
  const backend = await fixture(t);
  const { token } = await register(backend);
  const created = await backend.request("/teams", { method: "POST", token, body: { members } });
  assert.equal(created.status, 201);
  assert.equal(typeof created.body.team.id, "string");
  assert.deepEqual(created.body.team.members, members);
  const id = created.body.team.id;
  assert.deepEqual((await backend.request(`/teams/${id}`, { token })).body.team, created.body.team);
  const reversed = [...members].reverse();
  const updated = await backend.request(`/teams/${id}`, {
    method: "PUT", token, body: { members: reversed },
  });
  assert.equal(updated.status, 200);
  assert.deepEqual(updated.body.team, { id, name: "Meu time", members: reversed });
  assert.deepEqual((await backend.request("/teams", { token })).body.teams, [{ id, name: "Meu time", members: reversed }]);
  assert.equal((await backend.request(`/teams/${id}`, { method: "DELETE", token })).status, 204);
  assert.deepEqual((await backend.request("/teams", { token })).body.teams, []);
  error(await backend.request(`/teams/${id}`, { token }), 404, "TEAM_NOT_FOUND");
  error(await backend.request(`/teams/${id}`, { method: "DELETE", token }), 404, "TEAM_NOT_FOUND");
});

test("create and update validate six supported Pokémon in a stable order", async (t) => {
  const backend = await fixture(t);
  const { token } = await register(backend);
  const created = await backend.request("/teams", { method: "POST", token, body: { members } });
  const id = created.body.team.id;
  for (const invalidMembers of [[], members.slice(0, 5), [...members, "pikachu"],
    [...members.slice(0, 5), "missingno"], [...members.slice(0, 5), 25], "pikachu", null]) {
    for (const [path, method] of [["/teams", "POST"], [`/teams/${id}`, "PUT"]]) {
      error(await backend.request(path, { method, token, body: { members: invalidMembers } }), 400, "VALIDATION_ERROR");
    }
  }
  assert.deepEqual((await backend.request(`/teams/${id}`, { token })).body.team.members, members);
  assert.equal((await backend.request("/teams", {
    method: "POST", token, body: { members: Array(6).fill("pikachu") },
  })).status, 201);
});

test("one user's team cannot be read, overwritten or deleted by another user", async (t) => {
  const backend = await fixture(t);
  const owner = await register(backend, "owner@example.com");
  const other = await register(backend, "other@example.com");
  const created = await backend.request("/teams", { method: "POST", token: owner.token, body: { members } });
  const path = `/teams/${created.body.team.id}`;
  for (const method of ["GET", "PUT", "DELETE"]) {
    error(await backend.request(path, {
      method, token: other.token, ...(method === "PUT" ? { body: { members: [...members].reverse() } } : {}),
    }), 404, "TEAM_NOT_FOUND");
  }
  assert.deepEqual((await backend.request("/teams", { token: other.token })).body.teams, []);
  assert.deepEqual((await backend.request(path, { token: owner.token })).body.team.members, members);
});

test("accounts, sessions, saved teams and removals persist across backend restarts", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "poketeam-persist-"));
  const databasePath = join(directory, "test.sqlite");
  let backend = await start(databasePath);
  t.after(async () => {
    if (backend) await backend.stop();
    await rm(directory, { recursive: true, force: true });
  });
  const session = await register(backend);
  const created = await backend.request("/teams", { method: "POST", token: session.token, body: { members } });
  const id = created.body.team.id;
  await backend.stop();
  backend = undefined;
  backend = await start(databasePath);
  assert.deepEqual((await backend.request("/auth/me", { token: session.token })).body.user, session.user);
  assert.deepEqual((await backend.request("/teams", { token: session.token })).body.teams, [{ id, name: "Meu time", members }]);
  assert.equal((await backend.request("/auth/login", {
    method: "POST", body: { email: session.user.email, password },
  })).status, 200);
  assert.equal((await backend.request(`/teams/${id}`, { method: "DELETE", token: session.token })).status, 204);
  await backend.stop();
  backend = undefined;
  backend = await start(databasePath);
  assert.deepEqual((await backend.request("/teams", { token: session.token })).body.teams, []);
});

test("malformed requests, large bodies and SQL-like input return structured errors", async (t) => {
  const backend = await fixture(t);
  error(await backend.request("/auth/register", { method: "POST", raw: "{invalid" }), 400, "INVALID_JSON");
  error(await backend.request("/auth/register", {
    method: "POST", body: { email: "trainer@example.com", password, padding: "x".repeat(200_000) },
  }), 413, "PAYLOAD_TOO_LARGE");
  error(await backend.request("/does-not-exist"), 404, "NOT_FOUND");
  const { token } = await register(backend);
  error(await backend.request(`/teams/${encodeURIComponent("' OR 1=1 --")}`, { token }), 404, "TEAM_NOT_FOUND");
  error(await backend.request("/teams", { token: "' OR 1=1 --" }), 401, "UNAUTHORIZED");
  assert.equal((await backend.request("/health")).status, 200);
});

test("malformed percent encoding in a route is a client error and the API stays available", async (t) => {
  const backend = await fixture(t);
  for (const path of ["/teams/%ZZ", "/teams/%E0%A4%A"]) {
    error(await backend.request(path), 400, "INVALID_URL");
  }
  assert.equal((await backend.request("/health")).status, 200);
});

test("authentication throttling and CORS enforce configured limits", async (t) => {
  const backend = await fixture(t, {
    authRateLimitMax: 2,
    corsOrigins: ["http://localhost:8081"],
  });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    error(await backend.request("/auth/login", {
      method: "POST", body: { email: "unknown@example.com", password },
    }), 401, "INVALID_CREDENTIALS");
  }
  const limited = await backend.request("/auth/login", {
    method: "POST", body: { email: "unknown@example.com", password },
  });
  error(limited, 429, "RATE_LIMITED");
  assert.ok(limited.headers.get("retry-after"));
  const permitted = await backend.request("/health", { headers: { Origin: "http://localhost:8081" } });
  assert.equal(permitted.status, 200);
  assert.equal(permitted.headers.get("access-control-allow-origin"), "http://localhost:8081");
  const preflight = await backend.request("/auth/me", {
    method: "OPTIONS", headers: {
      Origin: "http://localhost:8081",
      "Access-Control-Request-Method": "PATCH",
      "Access-Control-Request-Headers": "authorization,content-type",
    },
  });
  assert.equal(preflight.status, 204);
  assert.ok(preflight.headers.get("access-control-allow-methods").split(",").includes("PATCH"));
  error(await backend.request("/health", { headers: { Origin: "https://untrusted.example" } }), 403, "ORIGIN_NOT_ALLOWED");
});

test("named teams trim names, preserve omitted names on update and reject invalid names", async (t) => {
  const backend = await fixture(t);
  const { token } = await register(backend);
  const created = await backend.request("/teams", {
    method: "POST", token, body: { name: "  Guardiões de Kanto  ", members },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.team.name, "Guardiões de Kanto");
  const path = `/teams/${created.body.team.id}`;
  assert.equal((await backend.request(path, { token })).body.team.name, "Guardiões de Kanto");
  const reordered = await backend.request(path, {
    method: "PUT", token, body: { members: [...members].reverse() },
  });
  assert.equal(reordered.status, 200);
  assert.equal(reordered.body.team.name, "Guardiões de Kanto");
  const renamed = await backend.request(path, {
    method: "PUT", token, body: { name: "  Os seis  ", members },
  });
  assert.equal(renamed.body.team.name, "Os seis");
  for (const name of ["", "   ", null, 42, "a".repeat(61), "Time\u0000inválido"]) {
    error(await backend.request("/teams", { method: "POST", token, body: { name, members } }), 400, "VALIDATION_ERROR");
    error(await backend.request(path, { method: "PUT", token, body: { name, members } }), 400, "VALIDATION_ERROR");
  }
  error(await backend.request(path, { method: "PUT", token, body: { name: "Somente nome" } }), 400, "VALIDATION_ERROR");
  assert.deepEqual((await backend.request("/teams", { token })).body.teams, [{
    id: created.body.team.id, name: "Os seis", members,
  }]);
  const shortest = await backend.request("/teams", { method: "POST", token, body: { name: "A", members } });
  assert.equal(shortest.status, 201);
  const longest = await backend.request("/teams", {
    method: "POST", token, body: { name: "a".repeat(60), members },
  });
  assert.equal(longest.status, 201);
});

test("display names are validated on registration and only an authenticated user can change their own profile", async (t) => {
  const backend = await fixture(t);
  for (const displayName of ["", " ", "A", null, 42, "a".repeat(41), "Nome\u0000inválido"]) {
    error(await backend.request("/auth/register", {
      method: "POST", body: { email: "invalid@example.com", password, displayName },
    }), 400, "VALIDATION_ERROR");
  }
  const owner = await register(backend, "owner@example.com", "  Enzo  ");
  const other = await register(backend, "other@example.com", "Misty");
  assert.equal(owner.user.displayName, "Enzo");
  error(await backend.request("/auth/me", { method: "PATCH", body: { displayName: "Outro" } }), 401, "UNAUTHORIZED");
  for (const displayName of [undefined, "", "A", null, 42, "a".repeat(41)]) {
    error(await backend.request("/auth/me", {
      method: "PATCH", token: owner.token, body: { displayName },
    }), 400, "VALIDATION_ERROR");
  }
  const changed = await backend.request("/auth/me", {
    method: "PATCH", token: owner.token,
    // Campos extras não alteram a identidade escolhida pela sessão.
    body: { displayName: "  Treinador Enzo  ", id: other.user.id, email: other.user.email },
  });
  assert.equal(changed.status, 200);
  assert.deepEqual(changed.body.user, { ...owner.user, displayName: "Treinador Enzo" });
  assert.deepEqual((await backend.request("/auth/me", { token: other.token })).body.user, other.user);
  assert.deepEqual((await backend.request("/auth/me", { token: owner.token })).body.user, changed.body.user);
  const login = await backend.request("/auth/login", {
    method: "POST", body: { email: owner.user.email, password },
  });
  assert.equal(login.body.user.displayName, "Treinador Enzo");
});

test("team names and profile edits remain after restarting the backend", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "poketeam-names-"));
  const databasePath = join(directory, "test.sqlite");
  let backend = await start(databasePath);
  t.after(async () => {
    if (backend) await backend.stop();
    await rm(directory, { recursive: true, force: true });
  });
  const session = await register(backend, "trainer@example.com", "Enzo");
  const created = await backend.request("/teams", {
    method: "POST", token: session.token, body: { name: "Equipe inicial", members },
  });
  const updated = await backend.request(`/teams/${created.body.team.id}`, {
    method: "PUT", token: session.token, body: { name: "Equipe renovada", members: [...members].reverse() },
  });
  const profile = await backend.request("/auth/me", {
    method: "PATCH", token: session.token, body: { displayName: "Enzo Sousa" },
  });
  await backend.stop();
  backend = undefined;
  backend = await start(databasePath);
  assert.deepEqual((await backend.request("/teams", { token: session.token })).body.teams, [updated.body.team]);
  assert.deepEqual((await backend.request("/auth/me", { token: session.token })).body.user, profile.body.user);
  assert.equal((await backend.request("/auth/login", {
    method: "POST", body: { email: session.user.email, password },
  })).body.user.displayName, "Enzo Sousa");
});

test("schema V1 migrates to V2 without losing accounts, password hashes, sessions or teams", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "poketeam-migration-"));
  const databasePath = join(directory, "legacy.sqlite");
  let backend;
  t.after(async () => {
    if (backend) await backend.stop();
    await rm(directory, { recursive: true, force: true });
  });
  const legacy = new DatabaseSync(databasePath);
  legacy.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE users (
      id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE,
      password_salt TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX sessions_user ON sessions(user_id);
    CREATE INDEX sessions_expiry ON sessions(expires_at);
    CREATE TABLE teams (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      members TEXT NOT NULL CHECK (json_valid(members)), created_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX teams_user ON teams(user_id, created_at DESC);
    PRAGMA user_version = 1;
  `);
  const { salt, hash } = await hashPassword(password);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + 86_400_000;
  legacy.prepare("INSERT INTO users VALUES (?, ?, ?, ?, ?)")
    .run("legacy-user", "legacy@example.com", salt, hash, Date.now());
  legacy.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(tokenHash(token), "legacy-user", expiresAt);
  legacy.prepare("INSERT INTO teams VALUES (?, ?, ?, ?)").run("legacy-team", "legacy-user", JSON.stringify(members), Date.now());
  legacy.close();

  backend = await start(databasePath);
  assert.equal(backend.db.prepare("PRAGMA user_version").get().user_version, 2);
  assert.deepEqual(backend.db.prepare("PRAGMA foreign_key_check").all(), []);
  const stored = backend.db.prepare("SELECT password_salt, password_hash FROM users WHERE id = ?").get("legacy-user");
  assert.equal(stored.password_salt, salt);
  assert.equal(stored.password_hash, hash);
  assert.equal(backend.db.prepare("SELECT expires_at FROM sessions WHERE token_hash = ?").get(tokenHash(token)).expires_at, expiresAt);
  assert.deepEqual((await backend.request("/auth/me", { token })).body.user, {
    id: "legacy-user", email: "legacy@example.com", displayName: "Treinador",
  });
  assert.deepEqual((await backend.request("/teams", { token })).body.teams, [{
    id: "legacy-team", name: "Meu time", members,
  }]);
  assert.equal((await backend.request("/auth/login", {
    method: "POST", body: { email: "legacy@example.com", password },
  })).status, 200);
  await backend.request("/teams/legacy-team", {
    method: "PUT", token, body: { name: "Time migrado", members },
  });
  await backend.request("/auth/me", { method: "PATCH", token, body: { displayName: "Treinador veterano" } });
  await backend.stop();
  backend = undefined;
  backend = await start(databasePath);
  assert.equal((await backend.request("/teams/legacy-team", { token })).body.team.name, "Time migrado");
  assert.equal((await backend.request("/auth/me", { token })).body.user.displayName, "Treinador veterano");
  assert.equal(backend.db.prepare("PRAGMA user_version").get().user_version, 2);
});
