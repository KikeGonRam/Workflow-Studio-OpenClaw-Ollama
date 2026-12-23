# Política de seguridad

## Alcance

Workflow Studio es una herramienta pensada para ejecutarse **en el equipo local**, junto a un Ollama
también local. No es un servicio para exponer a Internet tal como está.

Decisiones de diseño que conviene conocer:

- **La API no tiene autenticación.** Por eso `docker-compose.yml` publica los puertos solo en
  `127.0.0.1`. Si la expones en una red, ponla detrás de un proxy con autenticación.
- **CORS está abierto por defecto** (`CORS_ORIGIN=*`) para facilitar el desarrollo. Define el origen
  real del frontend en `.env` si cambias el despliegue.
- Las entradas se validan en el servidor (longitud del reto, nombre del modelo, paginación) y todas
  las consultas SQL usan parámetros.
- Los errores internos se devuelven con un mensaje genérico; el detalle no se filtra al cliente.
- Los secretos no se guardan en el repositorio: `.env` está ignorado y `.env.example` solo trae
  valores de ejemplo.

## Cómo reportar una vulnerabilidad

Usa el apartado **Security > Report a vulnerability** de este repositorio en GitHub para abrir un
reporte privado. Incluye los pasos para reproducirlo y la versión afectada. No publiques el detalle
en un issue abierto.

## Versiones con soporte

Solo la rama `main`. Dependabot propone las actualizaciones de dependencias cada semana y la CI
ejecuta `npm audit` en cada cambio.
