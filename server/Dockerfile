FROM node:20-alpine AS base
WORKDIR /app

# Installation des dependances (couche mise en cache separement)
COPY package*.json ./
RUN npm install --omit=dev

# Copie du code source
COPY src ./src

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

# Petit utilisateur non-root pour la securite
RUN addgroup -S app && adduser -S app -G app
USER app

CMD ["node", "src/index.js"]
