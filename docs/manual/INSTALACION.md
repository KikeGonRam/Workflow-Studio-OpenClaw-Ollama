# Instalación

## Con Docker

1. Instala Docker con Compose y [Ollama](https://ollama.com).
2. Descarga al menos un modelo: `ollama pull qwen2.5:0.5b`.
3. Levanta la aplicación:

   ```bash
   docker compose up --build -d
   ```

| Servicio | Dirección |
| --- | --- |
| Aplicación | <http://localhost:3000> |
| Salud de la API | <http://localhost:8080/api/health> |

Los puertos solo se publican en `127.0.0.1`, porque la API no pide sesión. Para detener todo sin perder el historial, usa `docker compose down`.

## Sin Docker

Necesitas Node.js 24 o superior. Define `OLLAMA_BASE_URL=http://127.0.0.1:11434` antes de arrancar la API: el valor por defecto solo sirve dentro de Docker.

```bash
# Terminal 1: API en http://localhost:8080
cd backend && npm ci && npm run dev

# Terminal 2: interfaz en http://localhost:5173
cd frontend && npm ci && npm run dev
```

## Variables

Son opcionales. Con Docker, copia `.env.example` como `.env` en la raíz. Sin Docker, la API lee `backend/.env`.

| Variable | Para qué sirve | Por defecto |
| --- | --- | --- |
| `OLLAMA_BASE_URL` | Dirección de Ollama | `http://host.docker.internal:11434` |
| `OLLAMA_MODEL` | Modelo al arrancar | `qwen2.5:0.5b` |
| `OPENCLAW_DASHBOARD_URL` | Panel de OpenClaw | `http://host.docker.internal:18789` |
| `CORS_ORIGIN` | Web que puede llamar a la API | `*` |
| `GENERATE_TIMEOUT_MS` | Espera máxima al generar | `120000` |
| `PORT` | Puerto de la API, sin Docker | `8080` |
| `DB_PATH` | Archivo SQLite, sin Docker | `backend/data/strategies.db` |
| `VITE_API_BASE_URL` | Prefijo de la API al compilar la interfaz | `/api` |

## Problemas comunes

| Síntoma | Causa y solución |
| --- | --- |
| Ollama aparece en rojo | No está en marcha, o `OLLAMA_BASE_URL` apunta a otro sitio |
| "No se pudo obtener respuesta de Ollama" | El modelo no está instalado o tardó más que `GENERATE_TIMEOUT_MS` |
| Se corta a los 180 segundos con Docker | Es el límite de nginx: sube también `proxy_read_timeout` en `frontend/nginx.conf` |
| OpenClaw aparece en rojo | Es normal si no lo usas |
