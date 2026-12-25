# Arquitectura

## Capas

```mermaid
flowchart TB
  persona([<b>Navegador</b>])
  subgraph gWeb [frontend/src]
    pages[<b>pages y components</b><br/>pantallas]
    hooks[<b>hooks</b><br/>datos, tema, preferencias]
    cliente[<b>services/api.js</b><br/>HTTP]
  end
  subgraph gApi [backend/src]
    rutas[<b>routes</b><br/>qué ruta va a cada controlador]
    control[<b>controllers y validators</b><br/>HTTP y datos de entrada]
    serv[<b>services</b><br/>Ollama, OpenClaw, prompt]
    repo[(<b>repositories</b><br/>SQLite)]
  end
  ollama[<b>Ollama</b>]
  persona --> pages --> hooks --> cliente
  cliente -->|/api| rutas --> control
  control --> serv --> ollama
  control --> repo

  classDef grupo fill:none,stroke:#8c959f,stroke-dasharray:4 4
  classDef cliente fill:#0969da,stroke:#0a3069,color:#fff,rx:8,ry:8
  classDef entrada fill:#8250df,stroke:#512a97,color:#fff,rx:8,ry:8
  classDef logica fill:#1a7f37,stroke:#0f5323,color:#fff,rx:8,ry:8
  classDef dato fill:#bc4c00,stroke:#762c00,color:#fff,rx:8,ry:8
  classDef externo fill:#57606a,stroke:#32383f,color:#fff,rx:8,ry:8
  class persona cliente
  class pages,hooks,cliente,rutas,control entrada
  class serv logica
  class repo dato
  class ollama externo
  class gWeb,gApi grupo
```

### API

| Carpeta | Responsabilidad |
| --- | --- |
| `index.js`, `app.js` | El primero abre el puerto y cierra en orden; el segundo une las piezas |
| `config/` | Lee las variables de entorno |
| `routes/`, `middleware/` | Rutas y errores |
| `controllers/`, `validators/` | Traducen entre HTTP y los servicios; límites de los datos |
| `services/` | Clientes de Ollama y OpenClaw, y texto que se envía al modelo |
| `repositories/` | Único lugar con SQL |

`createApp` recibe la configuración, el almacén y `fetch`: así las pruebas usan una base en memoria y un Ollama simulado.

### Interfaz

| Carpeta | Responsabilidad |
| --- | --- |
| `pages/` | Una por pestaña |
| `components/<dominio>/` | Piezas de `dashboard`, `history`, `stats` y `settings`; `ui/` guarda los iconos |
| `hooks/` | Carga de datos, tema, preferencias y WebSocket |
| `services/`, `utils/` | Llamadas a la API; exportación a PDF y JSON |
| `config/themes.js`, `styles/` | Paletas y estilos por bloque |

## Recorrido de una generación

```mermaid
sequenceDiagram
  autonumber
  actor P as Persona
  box rgba(130, 80, 223, 0.25) Entrada
    participant C as controllers/strategies
  end
  box rgba(26, 127, 55, 0.25) Reglas
    participant O as services/ollama
  end
  box rgba(188, 76, 0, 0.25) Datos
    participant S as repositories/strategies
  end
  P->>C: POST /api/ai/strategy
  alt dato no válido
    C-->>P: 400 con el motivo
  else dato válido
    C-->>P: evento strategy:generating
    C->>O: generate(reto, audiencia, tono, modelo)
    alt Ollama falla o tarda demasiado
      O-->>C: error
      C-->>P: 502 y evento strategy:error
    else responde
      O-->>C: texto
      C->>S: saveStrategy()
      C-->>P: 200 y evento strategy:generated
    end
  end
```
