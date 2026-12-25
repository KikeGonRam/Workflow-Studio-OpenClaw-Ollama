# Modelos

La aplicación usa cualquier modelo de conversación que tengas instalado en Ollama.

| Modelo | Tamaño | Cuándo elegirlo |
| --- | --- | --- |
| `qwen2.5:0.5b` | 0.37 GB | Probar la aplicación o equipos con poca memoria. Es el que viene por defecto |
| `llama3.2:latest` | 1.88 GB | Respuestas más completas en un equipo normal |
| `dolphin-mixtral:latest` | unos 26 GB | Equipos con mucha memoria |

La velocidad depende de tu equipo.

## Instalar o quitar

```bash
ollama list
ollama pull llama3.2:latest
ollama rm llama3.2:latest
```

## Cambiar el modelo en uso

- **Desde la interfaz:** Configuración, sección **Modelos de IA**. Se aplica a la siguiente propuesta.
- **Al arrancar:** define `OLLAMA_MODEL` en `.env`.

El cambio hecho en la interfaz vive en memoria: al reiniciar la API vuelve el modelo de `OLLAMA_MODEL`.

Si aparece "Model not found in Ollama", instálalo con `ollama pull` y recarga la página.
