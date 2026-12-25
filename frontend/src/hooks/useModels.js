import { useEffect, useState } from "react";
import { changeModel, getModels } from "../services/api.js";

/** Modelos instalados en Ollama y cambio del modelo en uso. */
export function useModels() {
  const [models, setModels] = useState([]);
  const [current, setCurrent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getModels();
        setModels(data.available || []);
        setCurrent(data.current || "");
      } catch (err) {
        console.error("Error loading models:", err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const select = async (name) => {
    setLoading(true);
    try {
      await changeModel(name);
      setCurrent(name);
    } catch (err) {
      console.error("Error changing model:", err);
    } finally {
      setLoading(false);
    }
  };

  return { models, current, loading, select };
}
