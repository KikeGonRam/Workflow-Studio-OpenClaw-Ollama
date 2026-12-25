import { useState } from "react";
import { getIntegrations } from "../../services/api.js";
import { Icon, StatusDot } from "../ui/Icon";

/** Estado de Ollama y OpenClaw: el del WebSocket o el de la última verificación manual. */
export function IntegrationsCard({ liveStatus }) {
  const [manualStatus, setManualStatus] = useState(null);
  const [error, setError] = useState("");
  const status = manualStatus ?? liveStatus;

  const check = async () => {
    setError("");
    try {
      setManualStatus(await getIntegrations());
    } catch (e) {
      setError(`No se pudo consultar integraciones: ${e.message}`);
    }
  };

  return (
    <article className="card">
      <h2>
        <Icon name="plug" />
        Integraciones en tiempo real
      </h2>
      <p style={{ marginBottom: "1rem" }}>
        {status ? (
          <>
            <StatusDot ok={!!status.ollama?.online} label="Ollama" />
            Ollama · <StatusDot ok={!!status.openclaw?.online} label="OpenClaw" />
            OpenClaw
          </>
        ) : (
          "Aún no verificado"
        )}
      </p>
      <button onClick={check} type="button">
        {status ? "Actualizar estado" : "Verificar estado"}
      </button>
      {status && (
        <div className="status">
          <h3>Detalles</h3>
          <p>
            <strong>Modelo:</strong> {status.ollama?.model || "No disponible"}
          </p>
          <p>
            <strong>Ollama:</strong> {status.ollama?.detail || "Sin información"}
          </p>
          <p>
            <strong>OpenClaw:</strong> {status.openclaw?.detail || "Sin información"}
          </p>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </article>
  );
}
