const SYSTEM_PROMPT =
  "You are a senior digital product strategist. Respond in concise, professional Spanish with sections and actionable bullets.";

/** Arma los mensajes que se envían al modelo para pedir la propuesta. */
export function buildMessages({ challenge, audience, tone }) {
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

  return [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ];
}
