import { useState } from "react";
import { Icon } from "./components/ui/Icon";
import { useTheme } from "./hooks/useTheme.js";
import { DashboardPage } from "./pages/DashboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SettingsPage } from "./pages/SettingsPage";
import { StatsPage } from "./pages/StatsPage";

const TABS = {
  dashboard: { label: "Dashboard", Page: DashboardPage },
  history: { label: "Historial", Page: HistoryPage },
  stats: { label: "Estadísticas", Page: StatsPage },
  settings: { label: "Configuración", Page: SettingsPage },
};

function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("dashboard");
  const { Page } = TABS[activeTab];

  return (
    <>
      <button className="theme-toggle" onClick={toggleTheme} title="Cambiar tema" aria-label="Cambiar tema">
        <Icon name={theme === "light" ? "moon" : "sun"} />
      </button>

      <main className="page">
        <nav className="nav-tabs">
          {Object.entries(TABS).map(([key, { label }]) => (
            <button
              key={key}
              className={`nav-tab ${activeTab === key ? "active" : ""}`}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        <Page theme={theme} onThemeChange={setTheme} />

        <footer style={{ marginTop: "3rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
          <p>Construido con OpenClaw, Ollama y React • Docker Compose • {new Date().getFullYear()}</p>
        </footer>
      </main>
    </>
  );
}

export default App;
