import { ModelPicker } from "../components/settings/ModelPicker";
import { Preferences } from "../components/settings/Preferences";
import { ThemePicker } from "../components/settings/ThemePicker";
import { Icon } from "../components/ui/Icon";

export function SettingsPage({ theme, onThemeChange }) {
  return (
    <div className="settings-view">
      <h2>
        <Icon name="settings" />
        Configuración
      </h2>
      <ThemePicker theme={theme} onChange={onThemeChange} />
      <ModelPicker />
      <Preferences />
      <section className="settings-section">
        <h3>Acerca de</h3>
        <p>
          <strong>OpenClaw + Ollama Studio</strong>
        </p>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Versión 2.0 • Fullstack con histórico, gráficos y exportación
        </p>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
          Desarrollado con React, Express, WebSocket y SQLite
        </p>
      </section>
    </div>
  );
}
