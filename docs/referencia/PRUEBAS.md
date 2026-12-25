# Pruebas

## Niveles

| Nivel | API | Interfaz |
| --- | --- | --- |
| UT · `tests/UT` | 13 | 10 |
| SIT · `tests/SIT` | 27 | 24 |
| UAT · `tests/UAT` | 4 | |

```bash
cd backend && npm test     # mínimos: 90 % de líneas y funciones, 80 % de ramas
cd frontend && npm test    # mínimos: 85 % de líneas y funciones, 80 % de ramas
```

No hace falta Ollama ni Docker.

## Qué cubre cada archivo

| Funcionalidad | Nivel | Archivo |
| --- | --- | --- |
| Guardar, listar, borrar y migrar la base; configuración | UT | `backend/tests/UT/almacen.test.js` |
| Límites de cada dato, paginación y texto para el modelo | UT | `backend/tests/UT/validadores.test.js` |
| Todas las rutas, errores de Ollama y eventos de Socket.IO | SIT | `backend/tests/SIT/api.test.js` |
| Cambiar de modelo, generar, consultar y borrar | UAT | `backend/tests/UAT/recorrido.test.js` |
| WebSocket y exportación a PDF y JSON | UT | `frontend/tests/UT/hooks.test.js` |
| Iconos y punto de estado | UT | `frontend/tests/UT/icon.test.jsx` |
| Pestañas, tema recordado, estado y generación | SIT | `frontend/tests/SIT/app.test.jsx` |
| Búsqueda, páginas, borrado y elementos por página | SIT | `frontend/tests/SIT/historial.test.jsx` |
| Totales y colores de las gráficas | SIT | `frontend/tests/SIT/estadisticas.test.jsx` |
| Temas, modelos y preferencias | SIT | `frontend/tests/SIT/configuracion.test.jsx` |

## Evidencia

Última ejecución local, 25 de diciembre de 2026:

```text
API        tests 44, pass 44, fail 0     líneas 100 %   ramas 93.28 %
Interfaz   Tests  34 passed (34)         líneas 99.61 % ramas 90.82 %
```

El [historial del CI](https://github.com/KikeGonRam/Workflow-Studio-OpenClaw-Ollama/actions/workflows/ci.yml) repite estas pruebas y además levanta `docker compose` para comprobar la API y Socket.IO a través de nginx.

## Qué no se comprueba

- La calidad del texto que genera el modelo: Ollama está simulado.
- El dibujo de las gráficas y el aspecto del PDF. Las gráficas se revisan en las capturas.
- La conexión con un OpenClaw real.
