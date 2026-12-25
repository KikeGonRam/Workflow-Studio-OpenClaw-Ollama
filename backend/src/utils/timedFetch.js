/** Devuelve un `fetch` con límite de tiempo sobre la implementación recibida. */
export function createTimedFetch(fetchImpl) {
  return async function timedFetch(url, options = {}, ms = 10000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetchImpl(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };
}
