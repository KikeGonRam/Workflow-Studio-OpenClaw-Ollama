const STATUS_TIMEOUT_MS = 3000;

/** Cliente del panel de OpenClaw: solo comprueba si responde. */
export function createOpenClaw({ config, timedFetch }) {
  const dashboardUrl = config.openclawBase;

  return {
    async status() {
      try {
        const res = await timedFetch(dashboardUrl, {}, STATUS_TIMEOUT_MS);
        return { online: res.ok, detail: res.ok ? "Dashboard reachable" : `HTTP ${res.status}`, dashboardUrl };
      } catch (error) {
        return { online: false, detail: error.message, dashboardUrl };
      }
    },
  };
}
