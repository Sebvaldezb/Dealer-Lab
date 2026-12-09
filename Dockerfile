# DIGVE 15.3 - Construccion del frontend y dependencias para Linux.
FROM node:22-bookworm AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY index.html vite.config.mjs ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

# Imagen de ejecucion: Express sirve dist y la API REST.
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/src ./src
COPY --from=build /app/dist ./dist
COPY scripts/crearAdmin.js ./scripts/crearAdmin.js
USER node
EXPOSE 4000
# Comprueba HTTP, no la disponibilidad de MySQL.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:4000/api/health',{signal:AbortSignal.timeout(3000)}).then(r=>{if(!r.ok)process.exitCode=1}).catch(()=>{process.exitCode=1})"
CMD ["npm", "start"]
