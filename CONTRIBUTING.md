# Contribuir

1. Crea una rama desde `main`.
2. Prepara el entorno con la [guía de instalación](docs/manual/INSTALACION.md).
3. Respeta las capas de [ARQUITECTURA](docs/referencia/ARQUITECTURA.md): el SQL va en `repositories`, y las llamadas HTTP de la interfaz en `services/api.js`.
4. Ejecuta `npm run lint` y `npm test` en `backend` y en `frontend`.
5. Abre un PR explicando qué cambia y cómo lo comprobaste.

No subas archivos `.env` ni bases de datos.
