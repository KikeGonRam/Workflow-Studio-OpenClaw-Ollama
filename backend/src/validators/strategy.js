const MIN_CHALLENGE = 10;
const MAX_CHALLENGE = 2000;
const MAX_FIELD = 100;
const MAX_PAGE = 100;
// Nombres de modelo de Ollama: "qwen2.5:0.5b", "library/llama3.2:latest", etc.
const MODEL_NAME = /^[A-Za-z0-9._:/-]{1,100}$/;

export function isModelName(value) {
  return typeof value === "string" && MODEL_NAME.test(value);
}

/** Devuelve el mensaje de error de la petición, o `null` si es válida. */
export function strategyError({ challenge, audience, tone, model }) {
  if (typeof challenge !== "string" || challenge.trim().length < MIN_CHALLENGE) {
    return `El campo 'challenge' debe tener al menos ${MIN_CHALLENGE} caracteres.`;
  }
  if (challenge.length > MAX_CHALLENGE) {
    return `El campo 'challenge' admite hasta ${MAX_CHALLENGE} caracteres.`;
  }
  for (const [name, value] of Object.entries({ audience, tone })) {
    if (typeof value !== "string" || !value.trim() || value.length > MAX_FIELD) {
      return `El campo '${name}' no es válido.`;
    }
  }
  return isModelName(model) ? null : "El campo 'model' no es válido.";
}

/** Límite (1 a 100, por defecto 50) y desplazamiento de una lista paginada. */
export function parsePagination(query) {
  return {
    limit: Math.min(Math.max(Number.parseInt(query.limit, 10) || 50, 1), MAX_PAGE),
    offset: Math.max(Number.parseInt(query.offset, 10) || 0, 0),
  };
}
