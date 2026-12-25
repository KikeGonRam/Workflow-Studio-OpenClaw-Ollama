# Workflow Studio

Aplicación web que genera propuestas de estrategia de negocio con un modelo de lenguaje que corre en tu propio equipo, mediante Ollama. Guarda el historial, muestra estadísticas y exporta los resultados.

[![CI](https://github.com/KikeGonRam/Workflow-Studio-OpenClaw-Ollama/actions/workflows/ci.yml/badge.svg)](https://github.com/KikeGonRam/Workflow-Studio-OpenClaw-Ollama/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/Node-24-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)

[Documentación](docs/README.md) · [Arquitectura](docs/referencia/ARQUITECTURA.md) · [API](docs/referencia/API.md) · [Contribuir](CONTRIBUTING.md) · [Seguridad](SECURITY.md)

![Panel con el estado de las integraciones](docs/assets/capturas/estudio/01-panel.png)

## Funcionalidades

- Propuesta con diagnóstico, arquitectura, plan de 30-60-90 días, riesgos y próximos pasos.
- Cambio de modelo de Ollama desde la interfaz, sin reiniciar.
- Historial paginado con búsqueda, exportación a PDF o JSON y copia al portapapeles.
- Gráficas de uso por día, audiencia y tono.
- Estado real de Ollama y OpenClaw por WebSocket, y seis temas de color.

## Arquitectura

```mermaid
flowchart LR
  persona([<b>Navegador</b>])
  subgraph compose [Docker Compose]
    nginx[<b>nginx</b><br/>interfaz y proxy]
    api[<b>API Express</b><br/>reglas y Socket.IO]
    db[(<b>SQLite</b><br/>historial)]
  end
  ollama[<b>Ollama</b><br/>modelo local]
  persona --> nginx
  nginx -->|/api y /socket.io| api
  api --> db
  api -->|genera| ollama

  classDef grupo fill:none,stroke:#8c959f,stroke-dasharray:4 4
  classDef cliente fill:#0969da,stroke:#0a3069,color:#fff,rx:8,ry:8
  classDef entrada fill:#8250df,stroke:#512a97,color:#fff,rx:8,ry:8
  classDef logica fill:#1a7f37,stroke:#0f5323,color:#fff,rx:8,ry:8
  classDef dato fill:#bc4c00,stroke:#762c00,color:#fff,rx:8,ry:8
  classDef externo fill:#57606a,stroke:#32383f,color:#fff,rx:8,ry:8
  class persona cliente
  class nginx entrada
  class api logica
  class db dato
  class ollama externo
  class compose grupo
```

| Componente | Tecnología |
| --- | --- |
| Interfaz | React 19, Vite, Chart.js y jsPDF, servida por nginx |
| API | Node.js 24, Express 5 y Socket.IO |
| Datos | SQLite con el módulo integrado de Node |

## Inicio rápido

Requisitos: Docker con Compose y [Ollama](https://ollama.com) en marcha.

```bash
ollama pull qwen2.5:0.5b
docker compose up --build -d
```

Abre <http://localhost:3000>. La [guía de instalación](docs/manual/INSTALACION.md) explica las variables y el desarrollo sin Docker.

## Vista previa

| Historial | Estadísticas |
| --- | --- |
| ![Historial de propuestas](docs/assets/capturas/estudio/03-historial.png) | ![Gráficas de uso](docs/assets/capturas/estudio/04-estadisticas.png) |

## Pruebas

| Nivel | Comando | Qué comprueba |
| --- | --- | --- |
| UT, SIT y UAT | `npm test` en `backend` | Validación, almacén, rutas, eventos y recorrido completo |
| UT y SIT | `npm test` en `frontend` | Pantallas, temas, exportación y errores de la API |

## Documentación

| Necesidad | Guía |
| --- | --- |
| Instalar y configurar | [Instalación](docs/manual/INSTALACION.md) |
| Usar cada pantalla | [Uso](docs/manual/USO.md) |
| Elegir un modelo | [Modelos](docs/manual/MODELOS.md) |
| Evidencia y límites de las pruebas | [Pruebas](docs/referencia/PRUEBAS.md) |
