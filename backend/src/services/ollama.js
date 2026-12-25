import { buildMessages } from "./prompt.js";

const STATUS_TIMEOUT_MS = 3000;

/** Cliente de Ollama: estado, modelos instalados y generación de propuestas. */
export function createOllama({ config, timedFetch }) {
  const tagsUrl = `${config.ollamaBase}/api/tags`;

  return {
    /** Pregunta a Ollama si responde y qué modelos tiene instalados. */
    async status(model) {
      try {
        const res = await timedFetch(tagsUrl, {}, STATUS_TIMEOUT_MS);
        if (!res.ok) return { online: false, detail: `HTTP ${res.status}`, model };
        const data = await res.json();
        return { online: true, detail: "Connected", model, models: (data.models || []).map((m) => m.name) };
      } catch (error) {
        return { online: false, detail: error.message, model };
      }
    },

    /** Modelos instalados, tal como los devuelve Ollama. */
    async listModels() {
      const res = await timedFetch(tagsUrl);
      if (!res.ok) throw new Error("Ollama not responding");
      return (await res.json()).models || [];
    },

    /** Pide la propuesta de estrategia y devuelve el texto. */
    async generate({ challenge, audience, tone, model }) {
      const res = await timedFetch(
        `${config.ollamaBase}/api/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            stream: false,
            options: { temperature: 0.7 },
            messages: buildMessages({ challenge, audience, tone }),
          }),
        },
        config.generateTimeoutMs,
      );
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
      const message = (await res.json())?.message?.content?.trim();
      if (!message) throw new Error("Ollama returned empty content");
      return message;
    },
  };
}
