import { useEffect, useState } from "react";
import { deleteStrategy, listStrategies } from "../services/api.js";

/** Página actual del historial. La búsqueda filtra solo esa página. */
export function useStrategies(limit) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  // Se incrementa para volver a pedir la página actual (por ejemplo tras borrar).
  const [reloadKey, setReloadKey] = useState(0);
  const offset = (page - 1) * limit;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const result = await listStrategies({ limit, offset });
        if (cancelled) return;
        setItems(result.items);
        setTotal(result.total);
      } catch (err) {
        console.error("Error loading strategies:", err);
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [limit, offset, reloadKey]);

  const search = (term) => {
    setSearchTerm(term);
    setPage(1);
  };

  const remove = async (id) => {
    try {
      await deleteStrategy(id);
      // Si era la última de la página, se vuelve a la anterior para no dejarla vacía.
      if (items.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((key) => key + 1);
    } catch (err) {
      console.error("Error deleting:", err);
    }
  };

  const term = searchTerm.toLowerCase();
  const strategies = items.filter(
    (s) => s.challenge.toLowerCase().includes(term) || s.audience.toLowerCase().includes(term),
  );

  return { strategies, loading, page, pages: Math.ceil(total / limit), setPage, searchTerm, search, remove };
}
