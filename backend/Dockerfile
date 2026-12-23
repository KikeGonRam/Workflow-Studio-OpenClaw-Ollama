FROM node:26-alpine

WORKDIR /app

# Solo dependencias de ejecución. Ya no hace falta compilar nada: SQLite viene con Node.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY src ./src

# Carpeta del archivo SQLite (se monta como volumen en docker-compose)
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node

EXPOSE 8080

CMD ["node", "src/index.js"]
