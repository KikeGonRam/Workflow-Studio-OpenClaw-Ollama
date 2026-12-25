import { useState } from "react";
import { createStrategy } from "../../services/api.js";
import { Icon } from "../ui/Icon";
import { StrategyForm } from "./StrategyForm";

/** Formulario de generación y propuesta devuelta por el modelo. */
export function StrategyCard() {
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState("");
  const [error, setError] = useState("");

  const generate = async (input) => {
    setLoading(true);
    setError("");
    try {
      setStrategy((await createStrategy(input)).content);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card strategy">
      <h2>
        <Icon name="target" />
        Generador de estrategia IA
      </h2>
      <p style={{ marginBottom: "1.5rem", fontSize: "0.95rem" }}>
        Describe tu reto, audiencia y tono. La IA generará una estrategia
        personalizada.
      </p>
      <StrategyForm loading={loading} onSubmit={generate} />
      {error && (
        <p className="error">
          <Icon name="alert" />
          {error}
        </p>
      )}
      {strategy && (
        <div>
          <h3 style={{ marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            <Icon name="chart" />
            Propuesta generada
          </h3>
          <pre className="output" aria-label="Propuesta IA">
            {strategy}
          </pre>
        </div>
      )}
    </section>
  );
}
