# Frontend

Interfaz de Workflow Studio: React 19 + Vite. En producción la sirve nginx, que además reenvía
`/api/` y `/socket.io/` al backend (ver `nginx.conf`).

## Estructura

| Archivo | Para qué sirve |
| --- | --- |
| `src/App.jsx` | Pestañas, tema claro/oscuro, verificación de integraciones y generador de estrategias |
| `src/HistoryView.jsx` | Historial paginado con búsqueda, exportación (PDF/JSON), copiar y borrar |
| `src/StatsView.jsx` | Gráficos (Chart.js) de uso por audiencia, tono y últimos 30 días |
| `src/SettingsView.jsx` | Selector de tema y de modelo de Ollama |
| `src/hooks.js` | Cliente Socket.IO (`useWebSocket`) y utilidades de exportación |
| `src/Icon.jsx` | Iconos SVG en línea y punto de estado |

## Comandos

```bash
npm ci           # instalar dependencias
npm run dev      # servidor de desarrollo (necesita el backend en el mismo origen o un proxy)
npm run lint     # ESLint
npm test         # Vitest con cobertura
npm run build    # compilación de producción en dist/
```

Variable opcional: `VITE_API_BASE_URL` (por defecto `/api`).
