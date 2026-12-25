import { usePreferences } from "../../hooks/usePreferences.js";

const PAGE_SIZES = [5, 10, 25, 50];

export function Preferences() {
  const { preferences, setPreference } = usePreferences();

  return (
    <section className="settings-section">
      <h3>Preferencias</h3>

      <label className="setting-option">
        <input
          type="checkbox"
          checked={preferences.autoSave}
          onChange={(e) => setPreference("autoSave", e.target.checked)}
        />
        <span>Guardar estrategias automáticamente</span>
      </label>

      <label className="setting-option">
        <input
          type="checkbox"
          checked={preferences.enableNotifications}
          onChange={(e) => setPreference("enableNotifications", e.target.checked)}
        />
        <span>Habilitar notificaciones</span>
      </label>

      <label className="setting-option">
        <span>Items por página en historial</span>
        <select
          value={preferences.itemsPerPage}
          onChange={(e) => setPreference("itemsPerPage", Number(e.target.value))}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
