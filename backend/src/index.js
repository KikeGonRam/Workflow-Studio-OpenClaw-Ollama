import dotenv from "dotenv";
import { createApp } from "./app.js";
import { loadConfig } from "./config/index.js";
import { createStore } from "./repositories/strategies.js";

// Punto de entrada: lee la configuración, abre la base de datos y levanta el servidor.
dotenv.config();

const config = loadConfig();
const store = createStore(config.dbPath);
const { httpServer } = createApp({ config, store });

httpServer.listen(config.port, "0.0.0.0", () => {
  console.log(`Backend escuchando en http://0.0.0.0:${config.port}`);
  console.log(`  Modelo:   ${config.model}`);
  console.log(`  Ollama:   ${config.ollamaBase}`);
  console.log(`  OpenClaw: ${config.openclawBase}`);
  console.log(`  Datos:    ${config.dbPath}`);
});

// Cierre ordenado para que Docker pueda detener el contenedor sin cortar escrituras.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    httpServer.close(() => {
      store.close();
      process.exit(0);
    });
  });
}
