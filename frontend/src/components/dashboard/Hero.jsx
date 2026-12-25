import { Icon } from "../ui/Icon";

export function Hero({ isConnected }) {
  return (
    <header className="hero">
      <span className="badge">
        <Icon name="sparkles" />
        OpenClaw + Ollama + Workflow Studio
      </span>
      <h1>Professional AI Studio</h1>
      <p>
        Fullstack dockerizado para estrategia de negocio, automatizaciones y
        operación asistida por IA local. Versión 2.0 con historial, gráficos y
        exportación.
      </p>
      {isConnected && (
        <span className="badge" style={{ marginLeft: "1rem" }}>
          <Icon name="plug" />
          WebSocket conectado
        </span>
      )}
    </header>
  );
}
