import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import { createModelsController } from "./controllers/models.js";
import { createStrategiesController } from "./controllers/strategies.js";
import { createSystemController } from "./controllers/system.js";
import { errorHandler, routeNotFound } from "./middleware/errors.js";
import { createRoutes } from "./routes/index.js";
import { createOllama } from "./services/ollama.js";
import { createOpenClaw } from "./services/openclaw.js";
import { createTimedFetch } from "./utils/timedFetch.js";

/**
 * Crea la aplicación HTTP y el servidor de WebSocket.
 *
 * Recibe sus dependencias para poder probarla sin Ollama ni disco:
 * - `config`: ver `loadConfig`.
 * - `store`: ver `createStore`.
 * - `fetchImpl`: sustituto de `fetch` (las pruebas simulan a Ollama con él).
 */
export function createApp({ config, store, fetchImpl = fetch }) {
  // El modelo en uso vive en memoria: al reiniciar vuelve al de la configuración.
  const state = { model: config.model };

  const app = express();
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, { cors: { origin: config.corsOrigin } });

  const timedFetch = createTimedFetch(fetchImpl);
  const ollama = createOllama({ config, timedFetch });
  const openclaw = createOpenClaw({ config, timedFetch });

  async function integrationStatus() {
    const [ollamaStatus, openclawStatus] = await Promise.all([ollama.status(state.model), openclaw.status()]);
    return { ollama: ollamaStatus, openclaw: openclawStatus };
  }

  io.on("connection", async (socket) => {
    socket.emit("status:update", await integrationStatus());
  });

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "1mb" }));
  app.use(
    "/api",
    createRoutes({
      system: createSystemController({ state, integrationStatus }),
      models: createModelsController({ ollama, state, io }),
      strategies: createStrategiesController({ ollama, store, state, io }),
    }),
  );
  app.use("/api", routeNotFound);
  app.use(errorHandler);

  return { app, httpServer, io, state };
}
