import { THEMES } from "../../config/themes.js";

export function ThemePicker({ theme: current, onChange }) {
  return (
    <section className="settings-section">
      <h3>Temas</h3>
      <p style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
        Elige tu esquema de colores preferido
      </p>
      <div className="theme-grid">
        {Object.entries(THEMES).map(([key, { name, colors }]) => (
          <button
            key={key}
            className={`theme-option ${current === key ? "active" : ""}`}
            aria-pressed={current === key}
            onClick={() => onChange(key)}
            style={{
              backgroundColor: colors["--bg-secondary"],
              color: colors["--text-primary"],
              border: `2px solid ${current === key ? colors["--accent"] : "transparent"}`,
            }}
          >
            <span className="theme-name">{name}</span>
            <div className="theme-preview">
              <div style={{ width: "12px", height: "12px", backgroundColor: colors["--accent"], borderRadius: "50%" }} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
