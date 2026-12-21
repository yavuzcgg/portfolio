#!/usr/bin/env bash
# VPS üzerinde çalıştırılır: ./deploy.sh
# Sıra önemli — sayfalar SSG olduğu için imaj derlenirken DB'nin dolu olması gerekir.
set -euo pipefail
cd "$(dirname "$0")"

[ -f .env ] || { echo "HATA: .env yok (.env.production.example'dan kopyalayın)"; exit 1; }
set -a; . ./.env; set +a

COMPOSE="docker compose -f docker-compose.prod.yml"

echo "==> 1/5 Veritabanı ayağa kaldırılıyor"
$COMPOSE up -d db

echo "==> 2/5 Şema + seed"
$COMPOSE build migrator
$COMPOSE run --rm migrator sh -c "npx prisma migrate deploy && npx prisma db seed"

echo "==> 3/5 Uygulama imajı derleniyor (DB'ye portfolio_net üzerinden bağlanır)"
docker build \
	--target runner \
	--network=host \
	--build-arg DATABASE_URL="postgresql://portfolio:${POSTGRES_PASSWORD}@127.0.0.1:5432/portfolio" \
	--build-arg NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL}" \
	--build-arg BUILD_ID="$(date +%s)" \
	-t portfolio-app:latest .

echo "==> 4/5 Servisler başlatılıyor"
$COMPOSE up -d app caddy

echo "==> 5/5 Durum"
$COMPOSE ps
echo
echo "Bitti. Site: ${NEXT_PUBLIC_SITE_URL}"
