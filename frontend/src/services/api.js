const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const jsonBody = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** Pide `path` y devuelve el cuerpo si la API responde `{ ok: true }`. */
async function request(path, options) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const body = await res.json();
  if (!res.ok || !body.ok) throw new Error(body.error || "Error desconocido");
  return body;
}

export async function getIntegrations() {
  // Esta ruta responde el estado directamente, sin el sobre { ok, data }.
  const res = await fetch(`${API_BASE}/integrations/status`);
  if (!res.ok) throw new Error("Error verificando integraciones");
  return res.json();
}

export const createStrategy = async (input) => (await request("/ai/strategy", jsonBody("POST", input))).data;

export async function listStrategies({ limit, offset }) {
  const { data, pagination } = await request(`/strategies?limit=${limit}&offset=${offset}`);
  return { items: data, total: pagination.total };
}

export const deleteStrategy = (id) => request(`/strategies/${id}`, { method: "DELETE" });

export const getStats = async () => (await request("/stats")).data;

export const getModels = async () => (await request("/models")).data;

export const changeModel = (model) => request("/config/model", jsonBody("POST", { model }));
