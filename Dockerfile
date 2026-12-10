FROM oven/bun:1.3
WORKDIR /app
COPY package.json bun.lock* ./
COPY sdk-shim ./sdk-shim
RUN bun install --production
COPY server.ts worker.ts db.ts seed.ts ./
COPY server-src ./server-src
COPY migrations ./migrations
COPY public ./public
COPY assets ./assets
ENV NODE_ENV=production
ENV DB_PATH=/data/site.db
EXPOSE 8787
CMD ["bun", "run", "server.ts"]
