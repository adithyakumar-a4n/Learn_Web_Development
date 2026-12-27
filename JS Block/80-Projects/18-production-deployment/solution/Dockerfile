FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production DATABASE_FILE=/data/tasks.db

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY scripts ./scripts

# The database lives in a volume. Without it, every release would start empty.
RUN mkdir /data && chown node:node /data
VOLUME /data

USER node
EXPOSE 4000
HEALTHCHECK CMD ["node", "-e", "fetch('http://localhost:4000/health/ready').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "src/server.js"]
