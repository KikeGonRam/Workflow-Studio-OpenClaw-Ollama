# API

Base: `http://localhost:8080/api`. No pide sesión.

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/health` | Estado del servicio y modelo en uso |
| GET | `/integrations/status` | Estado de Ollama y OpenClaw |
| GET | `/models` | Modelos instalados y modelo en uso |
| POST | `/config/model` | Cambia el modelo; debe estar instalado |
| POST | `/ai/strategy` | Genera y guarda una propuesta |
| GET | `/strategies` | Lista paginada con `limit` (1 a 100, por defecto 50) y `offset` |
| GET | `/strategies/:id` | Una propuesta |
| DELETE | `/strategies/:id` | Borra una propuesta |
| GET | `/stats` | Totales, reparto por audiencia y tono, y tendencia de 30 días |

Las respuestas tienen la forma `{ "ok": true, "data": ... }`. `/health` e `/integrations/status` devuelven sus campos directamente.

## Generar una propuesta

```bash
curl -X POST http://localhost:8080/api/ai/strategy \
  -H "Content-Type: application/json" \
  -d '{"challenge":"Quiero crecer mi negocio digital","audience":"fundadores","tone":"ejecutivo"}'
```

| Campo | Regla |
| --- | --- |
| `challenge` | Obligatorio, de 10 a 2000 caracteres |
| `audience`, `tone` | Opcionales, hasta 100 caracteres |
| `model` | Opcional; letras, números y `. _ : / -` |

## Errores

Forma: `{ "ok": false, "error": "..." }`.

| Código | Cuándo |
| --- | --- |
| 400 | Dato no válido o JSON mal formado |
| 404 | La ruta, la propuesta o el modelo no existe |
| 502 | Ollama no responde o falla |
| 500 | Fallo interno, sin detalles |

## Eventos de Socket.IO

| Evento | Cuándo se envía |
| --- | --- |
| `status:update` | Al conectar |
| `model:changed` | Al cambiar el modelo |
| `strategy:generating`, `strategy:generated`, `strategy:error` | Durante una generación |
| `strategy:deleted` | Al borrar |

La interfaz solo escucha `status:update`. Los demás están disponibles para otros clientes.
