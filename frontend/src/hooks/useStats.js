import { useEffect, useState } from "react";
import { getStats } from "../services/api.js";

const REFRESH_MS = 30000;

/** Estadísticas de uso, actualizadas cada 30 segundos. */
export function useStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setStats(await getStats());
      } catch (err) {
        console.error("Error loading stats:", err);
      } finally {
        setLoading(false);
      }
    };
    void load();
    const interval = setInterval(load, REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  return { stats, loading };
}
