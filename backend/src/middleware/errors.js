export function routeNotFound(_req, res) {
  res.status(404).json({ ok: false, error: "Route not found" });
}

/** Errores no controlados, incluido el JSON mal formado. No filtra el detalle interno. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ ok: false, error: status === 400 ? "JSON inválido" : "Error interno" });
}
