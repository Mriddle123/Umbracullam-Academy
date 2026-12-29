# Backend image. Build from the repository root, because the API uses the shared folder.
FROM node:22-slim AS build
WORKDIR /app
COPY shared ./shared
COPY backend ./backend
WORKDIR /app/backend
RUN npm install --no-audit --no-fund && npm run build && npm prune --omit=dev
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY --from=build /app /app
RUN mkdir -p /data && chown node /data
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
