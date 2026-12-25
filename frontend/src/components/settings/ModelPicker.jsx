import { useModels } from "../../hooks/useModels.js";
import { Icon } from "../ui/Icon";

const optionStyle = (active) => ({
  padding: "0.75rem 1rem",
  marginBottom: "0.5rem",
  border: `2px solid var(${active ? "--accent" : "--bg-secondary"})`,
  // `background` y no `backgroundColor`: los botones llevan un degradado que lo taparía.
  background: active ? "var(--accent)" : "transparent",
  color: active ? "#fff" : "var(--text-primary)",
  borderRadius: "8px",
  cursor: "pointer",
  transition: "all 0.3s ease",
  width: "100%",
  textAlign: "left",
});

const Message = ({ children }) => <p style={{ color: "var(--text-muted)" }}>{children}</p>;

export function ModelPicker() {
  const { models, current, loading, select } = useModels();

  return (
    <section className="settings-section">
      <h3>
        <Icon name="cpu" />
        Modelos de IA
      </h3>
      <p style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
        Selecciona el modelo Ollama para generar estrategias
      </p>
      {loading ? (
        <Message>Cargando modelos...</Message>
      ) : models.length === 0 ? (
        <Message>No hay modelos disponibles</Message>
      ) : (
        <div className="models-list">
          {models.map(({ name, size }) => (
            <button
              key={name}
              className={`model-option ${current === name ? "active" : ""}`}
              aria-pressed={current === name}
              onClick={() => select(name)}
              style={optionStyle(current === name)}
            >
              <strong>{name}</strong>
              <span style={{ marginLeft: "0.5rem", opacity: 0.7 }}>({size.toFixed(2)} GB)</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
