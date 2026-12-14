# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS build

WORKDIR /home/node
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --no-audit --no-fund

COPY --chown=node:node astro.config.mjs tsconfig.json ./
COPY --chown=node:node src/ ./src/
COPY --chown=node:node public/ ./public/
RUN --network=none npm run build

FROM node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS runtime
RUN addgroup -S -g 10001 app && adduser -S -D -H -u 10001 -G app -s /sbin/nologin app \
    && mkdir -p /runtime/etc /runtime/lib /runtime/bin \
    && grep '^app:' /etc/passwd > /runtime/etc/passwd \
    && grep '^app:' /etc/group > /runtime/etc/group \
    && cp /usr/local/bin/node /runtime/bin/node \
    && cp -L /lib/ld-musl-*.so.1 /usr/lib/libstdc++.so.6 /usr/lib/libgcc_s.so.1 /runtime/lib/

FROM scratch
COPY --from=runtime /runtime/ /
WORKDIR /app
COPY --from=build /home/node/dist/ ./dist/
COPY server.mts ./
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD ["/bin/node", "-e", "fetch('http://127.0.0.1:8080/',{method:'HEAD'}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
ENTRYPOINT ["/bin/node", "server.mts"]
