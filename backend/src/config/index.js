import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * Lee la configuración del servicio desde variables de entorno.
 * Recibe el entorno como argumento para poder probarla sin tocar `process.env`.
 */
export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT || 8080),
    ollamaBase: env.OLLAMA_BASE_URL || "http://host.docker.internal:11434",
    openclawBase: env.OPENCLAW_DASHBOARD_URL || "http://host.docker.internal:18789",
    model: env.OLLAMA_MODEL || "qwen2.5:0.5b",
    // Origen permitido para CORS y Socket.IO. "*" solo es adecuado en desarrollo local.
    corsOrigin: env.CORS_ORIGIN || "*",
    dbPath: env.DB_PATH || path.join(here, "..", "..", "data", "strategies.db"),
    generateTimeoutMs: Number(env.GENERATE_TIMEOUT_MS || 120000),
  };
}
