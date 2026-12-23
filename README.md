# Workflow Studio: OpenClaw + Ollama

[![CI](https://github.com/KikeGonRam/Workflow-Studio-OpenClaw-Ollama/actions/workflows/ci.yml/badge.svg)](https://github.com/KikeGonRam/Workflow-Studio-OpenClaw-Ollama/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/Node-24-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Ollama](https://img.shields.io/badge/IA%20local-Ollama-000000)

Aplicación web para generar propuestas de estrategia de negocio con un modelo de lenguaje que corre
**en tu propio equipo** (Ollama), guardar el historial, ver estadísticas y exportar los resultados.
Muestra además el estado de un panel de OpenClaw si lo tienes levantado.

![Panel principal](docs/capturas/01-panel.png)

## Qué hace

- Genera una propuesta (diagnóstico, arquitectura, roadmap 30-60-90, automatizaciones, riesgos y
  próximos pasos) a partir de un reto, una audiencia y un tono.
- Permite elegir el modelo de Ollama desde la interfaz, sin reiniciar nada.
- Guarda cada propuesta en SQLite y las muestra en un historial paginado con búsqueda.
- Exporta una propuesta a PDF o JSON, o la copia al portapapeles.
- Muestra gráficos de uso (últimos 30 días, por audiencia y por tono).
- Informa del estado **real** de Ollama y OpenClaw, y lo actualiza por WebSocket.
- Tiene seis temas de color y modo claro/oscuro.

## Capturas

| Propuesta generada | Historial |
| --- | --- |
| ![Propuesta generada](docs/capturas/02-estrategia-generada.png) | ![Historial](docs/capturas/03-historial.png) |

| Estadísticas | Configuración |
| --- | --- |
| ![Estadísticas](docs/capturas/04-estadisticas.png) | ![Configuración](docs/capturas/05-configuracion.png) |

Tema claro: [docs/capturas/06-tema-claro.png](docs/capturas/06-tema-claro.png).

Las capturas se tomaron con el backend real y un Ollama simulado, así que el texto de la propuesta es
de ejemplo.

## Arquitectura

```text
Navegador ──► nginx :3000 ──► /api/*        ──► Express :8080 ──► SQLite (volumen)
                         └──► /socket.io/*  ──► Socket.IO ───────► Ollama (/api/tags, /api/chat)
                                                                └─► OpenClaw (estado)
```

| Carpeta | Contenido |
| --- | --- |
| `backend/src/config.js` | Lee la configuración desde variables de entorno |
| `backend/src/database.js` | Almacén de estrategias sobre `node:sqlite` (sin dependencias nativas) |
| `backend/src/app.js` | Rutas REST, validación y eventos Socket.IO |
| `backend/src/index.js` | Punto de entrada y cierre ordenado |
| `frontend/src/` | Interfaz React (ver [frontend/README.md](frontend/README.md)) |
| `frontend/nginx.conf` | Sirve el frontend y reenvía `/api/` y `/socket.io/` |

## Requisitos

- Docker Desktop (o Docker Engine con Compose).
- [Ollama](https://ollama.com) corriendo en el equipo con al menos un modelo, por ejemplo:

  ```bash
  ollama pull qwen2.5:0.5b
  ```

- OpenClaw es opcional: solo se usa para mostrar su estado.

## Ejecutar con Docker

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

- Aplicación: <http://localhost:3000>
- Salud de la API: <http://localhost:8080/api/health>

Los puertos se publican solo en `127.0.0.1` porque la API no tiene autenticación (ver
[SECURITY.md](SECURITY.md)). Para detener todo: `docker compose down`.

## Desarrollo local

Necesitas Node 24 o superior.

```bash
# Terminal 1: API (http://localhost:8080)
cd backend && npm ci && npm run dev

# Terminal 2: interfaz (http://localhost:5173, con proxy a la API)
cd frontend && npm ci && npm run dev
```

Si Ollama corre en tu máquina fuera de Docker, define `OLLAMA_BASE_URL=http://127.0.0.1:11434` al
arrancar el backend.

### Variables de entorno

| Variable | Por defecto | Descripción |
| --- | --- | --- |
| `OLLAMA_BASE_URL` | `http://host.docker.internal:11434` | Dirección de Ollama |
| `OLLAMA_MODEL` | `qwen2.5:0.5b` | Modelo inicial |
| `OPENCLAW_DASHBOARD_URL` | `http://host.docker.internal:18789` | Panel de OpenClaw (opcional) |
| `CORS_ORIGIN` | `*` | Origen permitido para CORS y WebSocket |
| `GENERATE_TIMEOUT_MS` | `120000` | Tiempo máximo de espera al generar |
| `PORT` | `8080` | Puerto de la API |
| `DB_PATH` | `backend/data/strategies.db` | Archivo SQLite |

## API

Todas las respuestas son JSON con la forma `{ "ok": true, "data": ... }` o
`{ "ok": false, "error": "..." }`.

| Método y ruta | Descripción |
| --- | --- |
| `GET /api/health` | Estado del servicio y modelo actual |
| `GET /api/models` | Modelos instalados en Ollama y modelo actual |
| `POST /api/config/model` | Cambia el modelo (debe estar instalado); body `{ "model": "llama3.2:latest" }` |
| `GET /api/integrations/status` | Estado real de Ollama y OpenClaw |
| `POST /api/ai/strategy` | Genera y guarda una estrategia |
| `GET /api/strategies?limit&offset` | Lista paginada (límite máximo 100) |
| `GET /api/strategies/:id` | Una estrategia |
| `DELETE /api/strategies/:id` | Borra una estrategia |
| `GET /api/stats` | Totales, reparto por audiencia y tono, y tendencia de 30 días |

Ejemplo:

```bash
curl -X POST http://localhost:8080/api/ai/strategy \
  -H "Content-Type: application/json" \
  -d '{"challenge":"Quiero crecer mi negocio digital","audience":"fundadores","tone":"ejecutivo"}'
```

Validación: `challenge` de 10 a 2000 caracteres; `audience` y `tone` de hasta 100; `model` solo con
letras, números y `. _ : / -`.

Eventos Socket.IO: `status:update`, `model:changed`, `strategy:generating`, `strategy:generated`,
`strategy:error` y `strategy:deleted`.

## Pruebas y calidad

```bash
cd backend  && npm run lint && npm test   # node:test con cobertura mínima 90 % líneas
cd frontend && npm run lint && npm test   # Vitest + Testing Library
```

- El backend se prueba con un Ollama simulado inyectado, base de datos en memoria y clientes
  Socket.IO reales: no hace falta Ollama ni Docker.
- La CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) ejecuta lint, pruebas, compilación y
  `npm audit` de ambos paquetes, y después levanta `docker compose` para comprobar que la API y
  Socket.IO responden a través de nginx.
- Dependabot revisa dependencias, imágenes Docker y acciones cada semana.

## Documentación adicional

- [MODELS.md](MODELS.md): comparación de modelos de Ollama.
- [MODEL-SELECTOR-GUIDE.md](MODEL-SELECTOR-GUIDE.md): guía del selector de modelos.
- [ROADMAP.md](ROADMAP.md): ideas de evolución.
- [SECURITY.md](SECURITY.md): alcance y cómo reportar vulnerabilidades.

## Limitaciones conocidas

- Sin autenticación: pensado para uso local.
- La búsqueda del historial filtra solo la página que se está viendo, no todo el historial.
- Los textos de la interfaz están únicamente en español.
