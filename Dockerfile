# ---------- 1. build ----------
FROM node:22-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# build butuh format url aja, ga konek ke database beneran
ENV DATABASE_URL=mysql://build:build@localhost:3306/build
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

# script bikin admin dijadiin 1 file biar bisa jalan tanpa tsx
# yang ga ikut digabung cuma paket yang pasti ada di node_modules standalone
RUN npx esbuild scripts/create-admin.ts --bundle --platform=node --format=esm \
    --outfile=scripts-dist/create-admin.mjs \
    --external:@prisma/client --external:@prisma/client-runtime-utils \
    --banner:js="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);"

RUN mkdir -p public


# ---------- 2. prisma cli (buat migrate) ----------
FROM node:22-slim AS prisma-cli
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /prisma-cli

# versi diambil dari package-lock biar selalu sama
COPY package-lock.json /tmp/
RUN npm init -y > /dev/null \
  && npm install --omit=dev \
    prisma@$(node -p "require('/tmp/package-lock.json').packages['node_modules/prisma'].version") \
    dotenv@$(node -p "require('/tmp/package-lock.json').packages['node_modules/dotenv'].version")

COPY prisma ./prisma
COPY prisma.config.ts ./


# ---------- 3. yang jalan di server ----------
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=prisma-cli /prisma-cli /prisma-cli

WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/scripts-dist ./scripts

# folder foto, nanti ditimpa volume
RUN mkdir -p uploads && chown node:node uploads

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# migrate dulu tiap start, baru web jalan
CMD ["sh", "-c", "cd /prisma-cli && node node_modules/prisma/build/index.js migrate deploy && cd /app && exec node server.js"]
