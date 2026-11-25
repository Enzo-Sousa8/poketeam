import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

export function openDatabase(databasePath) {
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
  }
  const db = new DatabaseSync(databasePath);
  try {
    db.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
    let version = db.prepare("PRAGMA user_version").get().user_version;
    if (version > 2) throw new Error("Versão do banco mais recente que esta API.");
    if (version === 0) {
      db.exec(`
        BEGIN IMMEDIATE;
        CREATE TABLE users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password_salt TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          created_at INTEGER NOT NULL
        ) STRICT;
        CREATE TABLE sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at INTEGER NOT NULL
        ) STRICT;
        CREATE INDEX sessions_user ON sessions(user_id);
        CREATE INDEX sessions_expiry ON sessions(expires_at);
        CREATE TABLE teams (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          members TEXT NOT NULL CHECK (json_valid(members)),
          created_at INTEGER NOT NULL
        ) STRICT;
        CREATE INDEX teams_user ON teams(user_id, created_at DESC);
        PRAGMA user_version = 1;
        COMMIT;
      `);
      version = 1;
    }
    if (version === 1) {
      // ALTER TABLE preserva contas, hashes, sessões e a ordem dos integrantes.
      // A versão só avança após as duas colunas terem sido criadas com sucesso.
      db.exec(`
        BEGIN IMMEDIATE;
        ALTER TABLE users ADD COLUMN display_name TEXT NOT NULL DEFAULT 'Treinador';
        ALTER TABLE teams ADD COLUMN name TEXT NOT NULL DEFAULT 'Meu time';
        PRAGMA user_version = 2;
        COMMIT;
      `);
    }
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
