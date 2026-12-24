# The server is compiled ahead of time (`bun build --compile --aot`), the way Fellow delivers applications: the image
# that runs has the executable alone, without Bun, sources or node_modules. Build it on the platform it will run on.
FROM oven/bun:1.5.0-alpine AS build
WORKDIR /app
COPY api/package.json ./package.json
RUN bun install --production
COPY api/server.ts ./server.ts
RUN bun build --compile --aot --minify-syntax server.ts --outfile fellow-run-api

FROM alpine:3.24 AS runtime
RUN apk add --no-cache ca-certificates libstdc++
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build /app/fellow-run-api ./fellow-run-api
USER nobody
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/__fellow/health" || exit 1
CMD ["./fellow-run-api"]
