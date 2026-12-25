import { Icon } from "../ui/Icon";

export function Pagination({ page, pages, onChange }) {
  return (
    <div className="pagination">
      <button onClick={() => onChange(page - 1)} disabled={page === 1}>
        <Icon name="left" />
        Anterior
      </button>
      <span>
        Página {page} de {pages}
      </span>
      <button onClick={() => onChange(page + 1)} disabled={page >= pages}>
        Siguiente
        <Icon name="right" className="icon icon-after" />
      </button>
    </div>
  );
}
