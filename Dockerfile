FROM node:22-alpine

ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --chown=node:node . .
USER node

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["node", "server.js"]
