import { parsePagination, strategyError } from "../validators/strategy.js";

const notFound = (res) => res.status(404).json({ ok: false, error: "Strategy not found" });

/** Generación, consulta y borrado de estrategias. */
export function createStrategiesController({ ollama, store, state, io }) {
  return {
    async generate(req, res) {
      const { challenge, audience = "emprendedores", tone = "ejecutivo", model: requested } = req.body ?? {};
      const model = requested || state.model;
      const input = { challenge, audience, tone, model };

      const invalid = strategyError(input);
      if (invalid) return res.status(400).json({ ok: false, error: invalid });

      try {
        io.emit("strategy:generating", input);
        const content = await ollama.generate(input);
        const id = store.saveStrategy({ ...input, response: content });
        const timestamp = new Date().toISOString();

        io.emit("strategy:generated", { id, challenge, audience, tone, content, created_at: timestamp });
        res.json({ ok: true, data: { id, ...input, content, timestamp } });
      } catch (error) {
        io.emit("strategy:error", { error: error.message });
        res.status(502).json({ ok: false, error: "No se pudo obtener respuesta de Ollama.", detail: error.message });
      }
    },

    list(req, res) {
      const { limit, offset } = parsePagination(req.query);
      res.json({
        ok: true,
        data: store.listStrategies(limit, offset),
        pagination: { limit, offset, total: store.countStrategies() },
      });
    },

    show(req, res) {
      const strategy = store.getStrategy(req.params.id);
      if (!strategy) return notFound(res);
      res.json({ ok: true, data: strategy });
    },

    remove(req, res) {
      const { id } = req.params;
      if (!store.deleteStrategy(id)) return notFound(res);
      io.emit("strategy:deleted", { id });
      res.json({ ok: true, message: "Strategy deleted" });
    },

    stats(_req, res) {
      res.json({ ok: true, data: store.getStats() });
    },
  };
}
