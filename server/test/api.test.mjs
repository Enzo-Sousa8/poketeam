import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../src/app.mjs";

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

async function register(backend, email = "trainer@example.com") {
  const response = await backend.request("/auth/register", { method: "POST", body: { email, password } });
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
    assert.equal(team.members.length, 6);
    assert.ok(team.members.every((id) => validIds.has(id)));
  }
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
  assert.deepEqual(Object.keys(session.user).sort(), ["email", "id"]);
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
  assert.deepEqual(updated.body.team, { id, members: reversed });
  assert.deepEqual((await backend.request("/teams", { token })).body.teams, [{ id, members: reversed }]);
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
  assert.deepEqual((await backend.request("/teams", { token: session.token })).body.teams, [{ id, members }]);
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
  error(await backend.request("/health", { headers: { Origin: "https://untrusted.example" } }), 403, "ORIGIN_NOT_ALLOWED");
});
