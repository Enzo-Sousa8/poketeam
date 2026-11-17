import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const serverRoot = fileURLToPath(new URL("../", import.meta.url));
export const defaultDatabasePath = resolve(serverRoot, "data/poketeam.sqlite");
export const defaultCorsOrigins = [
  "http://localhost:8081",
  "http://127.0.0.1:8081",
  "http://localhost:19006",
];

export function readConfig(env = process.env) {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT deve ser um inteiro entre 1 e 65535.");
  }
  const corsOrigins = env.CORS_ORIGINS === undefined
    ? defaultCorsOrigins
    : env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean);
  for (const origin of corsOrigins) {
    const parsed = new URL(origin);
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.origin !== origin) {
      throw new Error("CORS_ORIGINS deve conter origens HTTP(S), sem caminho ou barra final.");
    }
  }
  return {
    port,
    host: env.HOST || "0.0.0.0",
    databasePath: env.DATABASE_PATH === ":memory:"
      ? ":memory:"
      : resolve(serverRoot, env.DATABASE_PATH || defaultDatabasePath),
    corsOrigins,
  };
}
