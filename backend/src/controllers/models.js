import { isModelName } from "../validators/strategy.js";

/** Consulta y cambio del modelo de Ollama en uso. */
export function createModelsController({ ollama, state, io }) {
  return {
    async list(_req, res) {
      try {
        const available = (await ollama.listModels()).map((m) => ({
          name: m.name,
          size: Math.round((m.size / 1024 ** 3) * 100) / 100,
          digest: String(m.digest || "").substring(0, 12),
        }));
        res.json({ ok: true, data: { available, current: state.model } });
      } catch (error) {
        res.status(502).json({ ok: false, error: error.message });
      }
    },

    async change(req, res) {
      const { model } = req.body ?? {};
      if (!isModelName(model)) {
        return res.status(400).json({ ok: false, error: "Model name required" });
      }
      try {
        // Se comprueba contra la lista de modelos instalados; no se carga el modelo en memoria.
        const installed = (await ollama.listModels()).map((m) => m.name);
        if (!installed.includes(model)) {
          return res.status(404).json({ ok: false, error: "Model not found in Ollama" });
        }
        state.model = model;
        io.emit("model:changed", { model });
        res.json({ ok: true, message: "Model changed", current: model });
      } catch (error) {
        res.status(502).json({ ok: false, error: error.message });
      }
    },
  };
}
