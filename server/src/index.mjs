import { createApp } from "./app.mjs";
import { readConfig } from "./config.mjs";

const config = readConfig();
const { app, close } = createApp(config);
const server = app.listen(config.port, config.host, () => {
  console.log(`PokeTeam API disponível em http://${config.host}:${config.port}/api`);
});
server.on("error", (error) => {
  console.error("Não foi possível iniciar a API:", error.message);
  close();
  process.exitCode = 1;
});

let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  const timeout = setTimeout(() => {
    server.closeAllConnections();
  }, 10_000);
  timeout.unref();
  server.close(() => {
    clearTimeout(timeout);
    close();
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
