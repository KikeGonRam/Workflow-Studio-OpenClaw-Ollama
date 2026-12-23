import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";

const MAX_CHALLENGE = 2000;
const MAX_FIELD = 100;
// Nombres de modelo de Ollama: "qwen2.5:0.5b", "library/llama3.2:latest", etc.
const MODEL_NAME = /^[A-Za-z0-9._:/-]{1,100}$/;

/**
 * Crea la aplicación HTTP y el servidor de WebSocket.
 *
 * Recibe sus dependencias para poder probarla sin Ollama ni disco:
 * - `config`: ver `loadConfig`.
 * - `store`: ver `createStore`.
 * - `fetchImpl`: sustituto de `fetch` (las pruebas simulan a Ollama con él).
 */
export function createApp({ config, store, fetchImpl = fetch }) {
  const state = { model: config.model };

  const app = express();
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, { cors: { origin: config.corsOrigin } });

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "1mb" }));

  /** `fetch` con límite de tiempo. */
  async function timedFetch(url, options = {}, ms = 10000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetchImpl(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  /** Pregunta a Ollama si responde y qué modelos tiene instalados. */
  async function checkOllama() {
    try {
      const res = await timedFetch(`${config.ollamaBase}/api/tags`, {}, 3000);
      if (!res.ok) return { online: false, detail: `HTTP ${res.status}`, model: state.model };
      const data = await res.json();
      return {
        online: true,
        detail: "Connected",
        model: state.model,
        models: (data.models || []).map((m) => m.name),
      };
    } catch (error) {
      return { online: false, detail: error.message, model: state.model };
    }
  }

  /** Pregunta al panel de OpenClaw si responde. */
  async function checkOpenClaw() {
    try {
      const res = await timedFetch(config.openclawBase, {}, 3000);
      return {
        online: res.ok,
        detail: res.ok ? "Dashboard reachable" : `HTTP ${res.status}`,
        dashboardUrl: config.openclawBase,
      };
    } catch (error) {
      return { online: false, detail: error.message, dashboardUrl: config.openclawBase };
    }
  }

  async function integrationStatus() {
    const [ollama, openclaw] = await Promise.all([checkOllama(), checkOpenClaw()]);
    return { ollama, openclaw };
  }

  /** Pide a Ollama la propuesta de estrategia y devuelve el texto. */
  async function generateStrategy({ challenge, audience, tone, model }) {
    const prompt = [
      `Reto: ${challenge.trim()}`,
      `Audiencia objetivo: ${audience}`,
      `Tono: ${tone}`,
      "Entrega una propuesta con:",
      "1) Diagnóstico breve",
      "2) Arquitectura recomendada (frontend, backend, datos, IA)",
      "3) Roadmap 30-60-90 días",
      "4) Automatizaciones de alto impacto",
      "5) Riesgos y mitigaciones",
      "6) Próximos 3 pasos ejecutables hoy",
    ].join("\n");

    const res = await timedFetch(
      `${config.ollamaBase}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          stream: false,
          options: { temperature: 0.7 },
          messages: [
            {
              role: "system",
              content:
                "You are a senior digital product strategist. Respond in concise, professional Spanish with sections and actionable bullets.",
            },
            { role: "user", content: prompt },
          ],
        }),
      },
      config.generateTimeoutMs,
    );

    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    const message = data?.message?.content?.trim();
    if (!message) throw new Error("Ollama returned empty content");
    return message;
  }

  // --- WebSocket -----------------------------------------------------------
  io.on("connection", async (socket) => {
    socket.emit("status:update", await integrationStatus());
  });

  // --- REST ----------------------------------------------------------------
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "openclaw-ollama-backend", time: new Date().toISOString(), model: state.model });
  });

  app.get("/api/models", async (_req, res) => {
    try {
      const ollamaRes = await timedFetch(`${config.ollamaBase}/api/tags`);
      if (!ollamaRes.ok) return res.status(502).json({ ok: false, error: "Ollama not responding" });
      const data = await ollamaRes.json();
      const available = (data.models || []).map((m) => ({
        name: m.name,
        size: Math.round((m.size / 1024 ** 3) * 100) / 100,
        digest: String(m.digest || "").substring(0, 12),
      }));
      res.json({ ok: true, data: { available, current: state.model } });
    } catch (error) {
      res.status(502).json({ ok: false, error: error.message });
    }
  });

  app.post("/api/config/model", async (req, res) => {
    const { model } = req.body ?? {};
    if (typeof model !== "string" || !MODEL_NAME.test(model)) {
      return res.status(400).json({ ok: false, error: "Model name required" });
    }
    try {
      // Se comprueba contra la lista de modelos instalados; no se carga el modelo en memoria.
      const tagsRes = await timedFetch(`${config.ollamaBase}/api/tags`);
      if (!tagsRes.ok) return res.status(502).json({ ok: false, error: "Ollama not responding" });
      const installed = ((await tagsRes.json()).models || []).map((m) => m.name);
      if (!installed.includes(model)) {
        return res.status(404).json({ ok: false, error: "Model not found in Ollama" });
      }
      state.model = model;
      io.emit("model:changed", { model: state.model });
      res.json({ ok: true, message: "Model changed", current: state.model });
    } catch (error) {
      res.status(502).json({ ok: false, error: error.message });
    }
  });

  app.get("/api/integrations/status", async (_req, res) => {
    res.json(await integrationStatus());
  });

  app.post("/api/ai/strategy", async (req, res) => {
    const { challenge, audience = "emprendedores", tone = "ejecutivo", model } = req.body ?? {};
    const selectedModel = model || state.model;

    if (typeof challenge !== "string" || challenge.trim().length < 10) {
      return res.status(400).json({ ok: false, error: "El campo 'challenge' debe tener al menos 10 caracteres." });
    }
    if (challenge.length > MAX_CHALLENGE) {
      return res.status(400).json({ ok: false, error: `El campo 'challenge' admite hasta ${MAX_CHALLENGE} caracteres.` });
    }
    for (const [name, value] of [["audience", audience], ["tone", tone]]) {
      if (typeof value !== "string" || !value.trim() || value.length > MAX_FIELD) {
        return res.status(400).json({ ok: false, error: `El campo '${name}' no es válido.` });
      }
    }
    if (typeof selectedModel !== "string" || !MODEL_NAME.test(selectedModel)) {
      return res.status(400).json({ ok: false, error: "El campo 'model' no es válido." });
    }

    try {
      io.emit("strategy:generating", { challenge, audience, tone, model: selectedModel });
      const content = await generateStrategy({ challenge, audience, tone, model: selectedModel });
      const id = store.saveStrategy({ challenge, audience, tone, model: selectedModel, response: content });
      const timestamp = new Date().toISOString();

      io.emit("strategy:generated", { id, challenge, audience, tone, content, created_at: timestamp });
      res.json({ ok: true, data: { id, challenge, audience, tone, model: selectedModel, content, timestamp } });
    } catch (error) {
      io.emit("strategy:error", { error: error.message });
      res.status(502).json({ ok: false, error: "No se pudo obtener respuesta de Ollama.", detail: error.message });
    }
  });

  app.get("/api/strategies", (req, res) => {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
    const offset = Math.max(Number.parseInt(req.query.offset, 10) || 0, 0);
    res.json({
      ok: true,
      data: store.listStrategies(limit, offset),
      pagination: { limit, offset, total: store.countStrategies() },
    });
  });

  app.get("/api/strategies/:id", (req, res) => {
    const strategy = store.getStrategy(req.params.id);
    if (!strategy) return res.status(404).json({ ok: false, error: "Strategy not found" });
    res.json({ ok: true, data: strategy });
  });

  app.delete("/api/strategies/:id", (req, res) => {
    if (!store.deleteStrategy(req.params.id)) {
      return res.status(404).json({ ok: false, error: "Strategy not found" });
    }
    io.emit("strategy:deleted", { id: req.params.id });
    res.json({ ok: true, message: "Strategy deleted" });
  });

  app.get("/api/stats", (_req, res) => {
    res.json({ ok: true, data: store.getStats() });
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ ok: false, error: "Route not found" });
  });

  // Errores no controlados, incluido el JSON mal formado.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    res.status(status).json({ ok: false, error: status === 400 ? "JSON inválido" : "Error interno" });
  });

  return { app, httpServer, io, state };
}
