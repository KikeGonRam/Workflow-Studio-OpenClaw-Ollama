import { useState } from "react";
import { Icon } from "../ui/Icon";

const INITIAL = {
  challenge:
    "Quiero escalar mi marca digital con automatizaciones semanales de contenido, leads y seguimiento comercial.",
  audience: "fundadores y equipos de growth",
  tone: "ejecutivo",
};

/** Reto, audiencia y tono. Llama a `onSubmit` con los tres valores. */
export function StrategyForm({ loading, onSubmit }) {
  const [form, setForm] = useState(INITIAL);
  const change = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={submit}>
      <label>
        <span>
          <Icon name="edit" />
          Reto de negocio
        </span>
        <textarea
          value={form.challenge}
          onChange={change("challenge")}
          placeholder="Describe el reto que quieres resolver..."
          required
        />
      </label>
      <div className="row">
        <label>
          <span>
            <Icon name="users" />
            Audiencia objetivo
          </span>
          <input
            type="text"
            value={form.audience}
            onChange={change("audience")}
            placeholder="ej: empresarios, estudiantes, emprendedores..."
            required
          />
        </label>
        <label>
          <span>
            <Icon name="mic" />
            Tono de comunicación
          </span>
          <select value={form.tone} onChange={change("tone")}>
            <option value="ejecutivo">Ejecutivo / Profesional</option>
            <option value="tecnico">Técnico / Especializado</option>
            <option value="comercial">Comercial / Persuasivo</option>
            <option value="creativo">Creativo / Innovador</option>
          </select>
        </label>
      </div>
      <button type="submit" disabled={loading}>
        {loading ? (
          "Generando estrategia..."
        ) : (
          <>
            <Icon name="send" />
            Generar propuesta
          </>
        )}
      </button>
    </form>
  );
}
