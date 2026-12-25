# Decisiones y límites

## Decisiones

| Decisión | Motivo |
| --- | --- |
| El modelo corre en tu equipo | El texto del reto no sale a un servicio externo |
| `node:sqlite` en lugar de un paquete | Evita compilar dependencias nativas en la imagen |
| Las piezas se reciben por parámetro en `createApp` | Las pruebas no necesitan Ollama, disco ni Docker |
| Cambiar de modelo comprueba la lista de instalados | Da un error claro sin cargar el modelo en memoria |
| Puertos solo en `127.0.0.1` | La API no pide sesión |
| Un solo valor de tema para toda la aplicación | Antes había dos y se contradecían al recargar |
| Las gráficas reciben colores ya resueltos | Se dibujan en un canvas, que no entiende las variables de CSS |

## Límites conocidos

- Sin sesión ni usuarios: es una herramienta local.
- La búsqueda del historial filtra solo la página cargada.
- El modelo elegido vuelve al inicial cuando se reinicia la API.
- Las opciones "Guardar automáticamente" y "Habilitar notificaciones" todavía no tienen efecto.
- La interfaz solo está en español.
