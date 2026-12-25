import { copyToClipboard, exportJSON, exportPDF } from "../../utils/export.js";
import { Icon } from "../ui/Icon";

/** Una estrategia guardada, con sus acciones. */
export function HistoryItem({ strategy, onDelete }) {
  return (
    <div className="history-item">
      <div className="history-header">
        <div>
          <h4>{strategy.audience}</h4>
          <p className="history-meta">
            {strategy.tone} • {new Date(strategy.created_at).toLocaleDateString("es-ES")}
          </p>
        </div>
        <div className="history-actions">
          <button onClick={() => exportJSON(strategy)} title="Exportar JSON" className="btn-small">
            <Icon name="download" />
            JSON
          </button>
          <button onClick={() => exportPDF(strategy)} title="Exportar PDF" className="btn-small">
            <Icon name="file" />
            PDF
          </button>
          <button
            onClick={() => copyToClipboard(strategy.response)}
            title="Copiar"
            aria-label="Copiar"
            className="btn-small"
          >
            <Icon name="copy" />
          </button>
          <button
            onClick={() => onDelete(strategy.id)}
            title="Eliminar"
            aria-label="Eliminar"
            className="btn-small btn-danger"
          >
            <Icon name="trash" />
          </button>
        </div>
      </div>
      <p className="history-challenge">{strategy.challenge}</p>
    </div>
  );
}
