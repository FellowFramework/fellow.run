FROM oven/bun:1.4.5-alpine AS deps
WORKDIR /app
COPY api/package.json ./package.json
RUN bun install --production

FROM oven/bun:1.4.5-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=deps /app/node_modules ./node_modules
COPY api/package.json ./package.json
COPY api/server.ts ./server.ts
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun -e "const r = await fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/__fellow/health'); process.exit(r.ok ? 0 : 1)"
CMD ["bun", "run", "server.ts"]
