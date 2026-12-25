import { HistoryItem } from "../components/history/HistoryItem";
import { Pagination } from "../components/history/Pagination";
import { Icon } from "../components/ui/Icon";
import { readPreferences } from "../hooks/usePreferences.js";
import { useStrategies } from "../hooks/useStrategies.js";

const Message = ({ children }) => (
  <p style={{ textAlign: "center", color: "var(--text-muted)" }}>{children}</p>
);

export function HistoryPage() {
  const history = useStrategies(readPreferences().itemsPerPage);

  const confirmDelete = (id) => {
    if (confirm("¿Eliminar esta estrategia?")) void history.remove(id);
  };

  return (
    <div className="history-view">
      <h2>
        <Icon name="book" />
        Historial de estrategias
      </h2>
      <input
        type="text"
        placeholder="Buscar por reto o audiencia..."
        value={history.searchTerm}
        onChange={(e) => history.search(e.target.value)}
        className="search-input"
      />

      {history.loading ? (
        <Message>Cargando...</Message>
      ) : history.strategies.length === 0 ? (
        <Message>No hay estrategias guardadas</Message>
      ) : (
        <>
          <div className="history-table">
            {history.strategies.map((strategy) => (
              <HistoryItem key={strategy.id} strategy={strategy} onDelete={confirmDelete} />
            ))}
          </div>
          <Pagination page={history.page} pages={history.pages} onChange={history.setPage} />
        </>
      )}
    </div>
  );
}
