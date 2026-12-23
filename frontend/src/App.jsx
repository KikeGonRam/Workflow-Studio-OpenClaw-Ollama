import { useState, useEffect } from "react";
import "./App.css";
import { HistoryView } from "./HistoryView";
import { StatsView } from "./StatsView";
import { SettingsView } from "./SettingsView";
import { useWebSocket } from "./hooks.js";
import { Icon, StatusDot } from "./Icon";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const defaultChallenge =
  "Quiero escalar mi marca digital con automatizaciones semanales de contenido, leads y seguimiento comercial.";

const TABS = {
  dashboard: "Dashboard",
  history: "Historial",
  stats: "Estadísticas",
  settings: "Configuración",
};

function DashboardTab() {
  const [challenge, setChallenge] = useState(defaultChallenge);
  const [audience, setAudience] = useState("fundadores y equipos de growth");
  const [tone, setTone] = useState("ejecutivo");
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState("");
  const [error, setError] = useState("");
  // Error de la verificación de integraciones (se muestra en su propia tarjeta).
  const [statusError, setStatusError] = useState("");
  // Resultado de la última verificación manual; si no hay, se usa el estado del WebSocket.
  const [manualStatus, setManualStatus] = useState(null);

  const { status: wsStatus, isConnected } = useWebSocket();
  const status = manualStatus ?? wsStatus;

  const statusSummary = !status ? (
    "Aún no verificado"
  ) : (
    <>
      <StatusDot ok={!!status.ollama?.online} label="Ollama" />
      Ollama · <StatusDot ok={!!status.openclaw?.online} label="OpenClaw" />
      OpenClaw
    </>
  );

  const checkIntegrations = async () => {
    setStatusError("");
    try {
      const res = await fetch(`${API_BASE}/integrations/status`);
      if (!res.ok) throw new Error("Error verificando integraciones");
      const data = await res.json();
      setManualStatus(data);
    } catch (e) {
      setStatusError(`No se pudo consultar integraciones: ${e.message}`);
    }
  };

  const generateStrategy = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/ai/strategy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challenge, audience, tone }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Error desconocido");
      }
      // La API responde { ok, data: { content, ... } }
      setStrategy(data.data.content);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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

      <section className="grid">
        <article className="card">
          <h2>
            <Icon name="plug" />
            Integraciones en tiempo real
          </h2>
          <p style={{ marginBottom: "1rem" }}>{statusSummary}</p>
          <button onClick={checkIntegrations} type="button">
            {status ? "Actualizar estado" : "Verificar estado"}
          </button>
          {status && (
            <div className="status">
              <h3>Detalles</h3>
              <p>
                <strong>Modelo:</strong>{" "}
                {status.ollama?.model || "No disponible"}
              </p>
              <p>
                <strong>Ollama:</strong>{" "}
                {status.ollama?.detail || "Sin información"}
              </p>
              <p>
                <strong>OpenClaw:</strong>{" "}
                {status.openclaw?.detail || "Sin información"}
              </p>
            </div>
          )}
          {statusError && <p className="error">{statusError}</p>}
        </article>

        <article className="card">
          <h2>
            <Icon name="zap" />
            Capacidades del stack
          </h2>
          <ul>
            {[
              "Generación de estrategias con IA local",
              "Historial con búsqueda y paginación",
              "Gráficos de estadísticas (30 días)",
              "Exportar a PDF y JSON",
              "6 temas personalizables",
              "WebSocket en tiempo real",
            ].map((item) => (
              <li key={item}>
                <Icon name="check" />
                {item}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="card strategy">
        <h2>
          <Icon name="target" />
          Generador de estrategia IA
        </h2>
        <p style={{ marginBottom: "1.5rem", fontSize: "0.95rem" }}>
          Describe tu reto, audiencia y tono. La IA generará una estrategia
          personalizada.
        </p>
        <form onSubmit={generateStrategy}>
          <label>
            <span>
              <Icon name="edit" />
              Reto de negocio
            </span>
            <textarea
              value={challenge}
              onChange={(e) => setChallenge(e.target.value)}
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
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="ej: empresarios, estudiantes, emprendedores..."
                required
              />
            </label>
            <label>
              <span>
                <Icon name="mic" />
                Tono de comunicación
              </span>
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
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
    </>
  );
}

function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      const preferred = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      return saved || preferred;
    }
    return "dark";
  });

  const [activeTab, setActiveTab] = useState("dashboard");

  // Apply theme
  useEffect(() => {
    const html = document.documentElement;
    if (theme === "dark") {
      html.removeAttribute("data-theme");
    } else {
      html.setAttribute("data-theme", "light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const renderTab = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardTab />;
      case "history":
        return <HistoryView />;
      case "stats":
        return <StatsView />;
      case "settings":
        return <SettingsView />;
      default:
        return <DashboardTab />;
    }
  };

  return (
    <>
      <button
        className="theme-toggle"
        onClick={toggleTheme}
        title="Cambiar tema"
        aria-label="Cambiar tema"
      >
        <Icon name={theme === "dark" ? "sun" : "moon"} />

      </button>

      <main className="page">
        <nav className="nav-tabs">
          {Object.entries(TABS).map(([key, label]) => (
            <button
              key={key}
              className={`nav-tab ${activeTab === key ? "active" : ""}`}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        {renderTab()}

        <footer
          style={{
            marginTop: "3rem",
            textAlign: "center",
            color: "var(--text-muted)",
            fontSize: "0.9rem",
          }}
        >
          <p>
            Construido con OpenClaw, Ollama y React • Docker Compose • {new Date().getFullYear()}
          </p>
        </footer>
      </main>
    </>
  );
}

export default App;
