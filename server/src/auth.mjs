import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const dummySalt = "9c3cc718712bd85927764311c9013b3b8";
const dummyHash = Buffer.alloc(64);

export function tokenHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return { salt, hash: hash.toString("hex") };
}

export async function verifyPassword(password, user) {
  // Também executa o custo do hash quando o email não existe.
  const hash = await scryptAsync(password, user?.password_salt ?? dummySalt, 64);
  const expected = user ? Buffer.from(user.password_hash, "hex") : dummyHash;
  return timingSafeEqual(hash, expected) && Boolean(user);
}

export function issueSession(db, user, now, sessionTtlMs) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = now + sessionTtlMs;
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(tokenHash(token), user.id, expiresAt);
  return {
    token,
    user: { id: user.id, email: user.email, displayName: user.displayName },
    expiresAt: new Date(expiresAt).toISOString(),
  };
}
