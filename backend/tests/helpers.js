import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config/index.js";
import { createStore } from "../src/repositories/strategies.js";

/** Respuesta JSON como la devolvería `fetch`. */
export function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

export const OLLAMA = "http://ollama.test";
export const OPENCLAW = "http://openclaw.test";

/**
 * Ollama y OpenClaw simulados. `overrides` permite cambiar la respuesta de una ruta
 * concreta, por ejemplo `{ "/api/chat": () => jsonResponse({}, 500) }`.
 */
export function fakeFetch(overrides = {}) {
  const calls = [];
  const routes = {
    "/api/tags": () =>
      jsonResponse({
        models: [
          { name: "qwen2.5:0.5b", size: 397821319, digest: "abcdef1234567890" },
          { name: "llama3.2:latest", size: 2019393189, digest: "1234567890abcdef" },
        ],
      }),
    "/api/chat": () => jsonResponse({ message: { content: "  Propuesta de prueba  " } }),
    ...overrides,
  };
  const impl = async (url, options = {}) => {
    calls.push({ url, options });
    if (url.startsWith(OPENCLAW)) {
      return overrides.openclaw ? overrides.openclaw() : jsonResponse({}, 200);
    }
    const route = Object.keys(routes).find((r) => url === `${OLLAMA}${r}`);
    if (!route) throw new Error(`ruta no simulada: ${url}`);
    return routes[route](url, options);
  };
  impl.calls = calls;
  return impl;
}

/** Levanta la aplicación en un puerto libre y devuelve utilidades para las pruebas. */
export async function startServer({ fetchImpl = fakeFetch(), env = {} } = {}) {
  const config = loadConfig({ OLLAMA_BASE_URL: OLLAMA, OPENCLAW_DASHBOARD_URL: OPENCLAW, ...env });
  const store = createStore(":memory:");
  const { httpServer, io, state } = createApp({ config, store, fetchImpl });
  await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}`;

  return {
    base,
    store,
    state,
    fetchImpl,
    async request(method, path, body) {
      // `body` puede ser un objeto (se serializa) o un texto ya armado (JSON inválido a propósito).
      const payload = typeof body === "string" ? body : JSON.stringify(body);
      const res = await fetch(`${base}${path}`, {
        method,
        headers: body === undefined ? {} : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : payload,
      });
      return { status: res.status, body: await res.json() };
    },
    async close() {
      await io.close();
      store.close();
    },
  };
}
