# Base de datos

Un archivo SQLite con una sola tabla. Con Docker vive en el volumen `backend-data`.

```mermaid
erDiagram
  strategies {
    TEXT id PK "strat_fecha_aleatorio"
    TEXT challenge "reto"
    TEXT audience
    TEXT tone
    TEXT response "propuesta del modelo"
    TEXT model "vacío en registros antiguos"
    DATETIME created_at "UTC, con índice"
    DATETIME updated_at "UTC"
  }
```

- La tabla se crea sola al arrancar.
- Si el archivo es de una versión sin la columna `model`, se añade al abrirlo y se conservan los datos.
- Todas las consultas usan parámetros.
- Borrar una propuesta es definitivo.

Para guardar una copia con la aplicación detenida, copia el archivo indicado en `DB_PATH`.
