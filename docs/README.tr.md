# Yavuz Çelik — Portfolyo Sitesi

Kişisel portfolyo sitesi ve içerik yönetimi için admin paneli. Site Türkçe ve İngilizce.

**Canlı:** [yavuzcelik.com](https://yavuzcelik.com) · English: [README.md](../README.md)

Kullanılan teknolojiler:

- Next.js 16 (App Router)
- Prisma 7 ve PostgreSQL
- next-intl (TR/EN)
- Tailwind v4
- motion
- `jose` tabanlı hafif admin oturumu

## Özellikler

**Public site**

- Gerçek siyah (#000) koyu tema ve ayrı tasarlanmış açık tema.
- Katmanlı sistem şemalı hero ve proje başına mimari diyagramı.
- Scroll-spy navbar ve TR/EN dil geçişi.
- Ayrı bölümler: iş projeleri, yan projeler (`kind = PERSONAL`) ve yayınlar.

**Admin panel (`/admin`)**

- Proje, yetenek, deneyim ve site ayarları için CRUD. TR/EN içerik sekmelerle yan yana girilir.
- İletişim mesajları için gelen kutusu ve ayrı spam kutusu.
- Görsel yükleme. Dosyalar diske yazılır: prod'da `/app/uploads` volume'üne gider ve Caddy doğrudan sunar.

**SEO**

- Sayfa başına canonical ve hreflang.
- OpenGraph ve Twitter kartı (`public/og.png`).
- JSON-LD, sitemap.xml ve robots.txt.

**Güvenlik**

- `next.config.ts` içinde CSP (nonce'suz, SSG korunsun diye), HSTS ve diğer başlıklar.
- Login ve iletişim formunda hız sınırı.
- Href olarak basılan alanlarda URL doğrulaması.

## Tasarım dili

Site bir teknik rapor gibi okunur: numaralı bölümler, sol kenar etiketleri ve "ŞEKİL n" altyazılı diyagramlar. Kart, pill ve gradient metin kullanılmaz.

- **Renk rolleri** (`src/app/globals.css`): amber etiket ve figür numarası içindir. Indigo (`--signal`) diyagramlarda akan veriyi ve aktif durumu gösterir.
- **Tipografi:** IBM Plex Sans ve IBM Plex Mono (`src/lib/fonts.ts`). Mono yalnız teknik etiketlerde kullanılır.
- **Hareket:** Tek motif var, tel boyunca ilerleyen sinyal. İçerik SSR'da görünür gelir. Reveal animasyonu yalnız JS varken ve `prefers-reduced-motion` kapalıyken uygulanır.

### Kodda tutulan içerik

Bu içerik veritabanında değil, kodda durur:

- **Proje diyagramları:** `src/content/diagrams.ts`, slug'a göre. Bir projenin açıklaması değişirse buradaki tanım da güncellenmeli. Diyagramdaki her düğüm açıklamada geçen bir şeyi göstermeli.
- **Yayınlar:** `src/content/publications.ts`. Yalnız kabul edilmiş veya sunulmuş çalışmalar girer. Hakemdeki dergi başvuruları kabul gelince eklenir.

### Yan proje eklemek

Admin panelinde yeni proje açıp **Tür = Yan proje** seç. Proje hâlâ geliştiriliyorsa **Durum = Geliştiriliyor** seç. Ana sayfadaki "Yan projeler" bölümü yayında en az bir yan proje varken kendiliğinden görünür, sonraki bölümlerin numaraları da kayar.

## Geliştirme

```powershell
npm run db:up        # Postgres (localhost:5434), Docker Desktop açık olmalı
npm install          # Prisma client da üretilir
copy .env.example .env   # AUTH_SECRET ve admin bilgilerini doldur
npm run db:migrate
npm run db:seed
npm run dev
```

`AUTH_SECRET` üretmek için: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

- Site: <http://localhost:3000>, `/tr` adresine yönlenir
- Admin: <http://localhost:3000/admin>, `.env` içindeki `ADMIN_EMAIL` / `ADMIN_PASSWORD` ile giriş
- DB arayüzü: `npm run db:studio`

## Testler

```powershell
npm test             # birim testleri (Vitest)
npm run build        # E2E derlenmiş uygulamaya karşı koşar
npm run test:e2e     # Playwright, masaüstü ve mobil
```

CI'da her push'ta önce tip kontrolü, lint ve birim testleri çalışır. Ardından seed'li bir Postgres servisiyle build alınır ve E2E testleri koşar. Hepsi geçmeden deploy olmaz.

## Ekran görüntüleri

`npm run screenshots` komutu `docs/screenshots/` klasörünü canlı siteden yeniler. `SITE=http://localhost:3000` verilirse yerel sunucudan alır; bu modda admin paneli görüntüsü de alınır (`.env` içindeki admin bilgisiyle).

## Deploy (Hetzner VPS ve Docker)

Sunucuda Docker ve Docker Compose kurulu, 80 ve 443 portları açık olmalı.

```bash
git clone <repo> /opt/portfolio && cd /opt/portfolio
cp .env.production.example .env && nano .env   # parolaları doldur
./deploy.sh
```

`deploy.sh` şu sırayla çalışır:

1. Postgres'i başlatır.
2. `prisma migrate deploy` ve seed çalıştırır.
3. Uygulama imajını derler.
4. App ve Caddy servislerini kaldırır.

Caddy, `SITE_DOMAIN` için Let's Encrypt sertifikasını otomatik alır.

**Neden bu sıra:** Public sayfalar SSG. Proje slug'ları `generateStaticParams` ile DB'den okunur, yani `next build` sırasında veritabanı ayakta ve seed'li olmalı. Aynı sebeple imaj sunucuda derlenir.

**Otomatik deploy:** master'a yapılan push GitHub Actions'ı tetikler. Kontroller geçerse sunucuya SSH ile bağlanılır. Kullanılan anahtar `authorized_keys` dosyasında `command=` ile tek bir deploy betiğine kilitlidir. Son adımda sağlık kontrolü yapılır.

## Mimari notlar

- `src/proxy.ts` Next 16'nın middleware dosyasıdır. `/admin` oturum korumasını ve next-intl locale yönlendirmesini tek dosyada yapar.
- İki ayrı root layout var: `(site)/[locale]/layout.tsx` public site için, `(admin)/admin/layout.tsx` panel için. `/admin` adresi locale dışındadır.
- İçerik i18n'i çift kolonla tutulur (`titleTr` / `titleEn`). UI metinleri `messages/*.json` dosyalarındadır.
