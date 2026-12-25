/** Salud del servicio y estado de las integraciones. */
export function createSystemController({ state, integrationStatus }) {
  return {
    health(_req, res) {
      res.json({
        ok: true,
        service: "openclaw-ollama-backend",
        time: new Date().toISOString(),
        model: state.model,
      });
    },

    async integrations(_req, res) {
      res.json(await integrationStatus());
    },
  };
}
