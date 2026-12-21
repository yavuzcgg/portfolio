# syntax=docker/dockerfile:1

# ---------- ortak taban ----------
FROM node:22-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat
ENV NEXT_TELEMETRY_DISABLED=1

# ---------- bağımlılıklar (postinstall -> prisma generate) ----------
FROM base AS deps
COPY package.json package-lock.json prisma.config.ts tsconfig.json ./
# Yalnız şema: postinstall'daki prisma generate'e yeten bu. seed.ts ve
# migration'lar buraya girerse her içerik değişikliğinde npm ci baştan çalışır.
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN npm ci

# ---------- migrate/seed: DB'ye build'de değil, çalışırken bağlanır ----------
FROM deps AS migrator
COPY prisma ./prisma
CMD ["npx", "prisma", "migrate", "deploy"]

# ---------- derleme: sayfalar SSG olduğu için DB'ye BAĞLANIR ----------
FROM deps AS builder
ARG DATABASE_URL
ARG NEXT_PUBLIC_SITE_URL
# Sayfalar DB icerigi ile uretildigi icin build ciktisi kaynak koda DEGIL veritabanina
# da baglidir. Docker bunu goremez ve katmani onbellekten verir; her deploy'da degisen
# BUILD_ID ile bu katmani bilerek geçersiz kiliyoruz.
ARG BUILD_ID=dev
ENV DATABASE_URL=$DATABASE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NODE_ENV=production
COPY . .
RUN echo "build id: $BUILD_ID" && npm run build

# ---------- çalışma imajı: minimal standalone çıktı ----------
FROM base AS runner
ENV NODE_ENV=production
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Yüklenen görseller kalıcı volume'de durur, Caddy tarafından sunulur
RUN mkdir -p /app/uploads && chown nextjs:nodejs /app/uploads
ENV UPLOAD_DIR=/app/uploads

USER nextjs
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
CMD ["node", "server.js"]
