# yavuzcelik.com

My personal portfolio: a bilingual (English / Turkish) site with a small admin panel for managing its content.

**Live:** [yavuzcelik.com](https://yavuzcelik.com) · Türkçe: [docs/README.tr.md](docs/README.tr.md)

![Home page, dark theme](docs/screenshots/home-dark.png)

## Features

### Public site

- Reads like a technical report: numbered sections, margin labels, and figures with captions. The design avoids cards, pills and gradient text.
- Hero diagram of the system layers I work across. It is drawn in SVG with a small perspective projection (about 60 primitives, no Three.js).
- A case study page for each project, with an architecture diagram, a sticky table of contents and previous/next navigation.
- Separate sections for client work, side projects, and publications (IEEE ICEECIT 2026, 48th IBIMA).
- Dark and light themes, each designed on its own rather than inverted.
- English and Turkish versions, with a toggle that stays on the current page.
- A contact form protected by a honeypot, rate limiting and a spam scorer. Spam is flagged for review, never silently deleted.
- Content is visible in the server-rendered HTML; reveal animations run only when JavaScript is on and `prefers-reduced-motion` is off.

### Admin panel (`/admin`)

- Create, edit and delete projects, skills, experience and site settings, with English and Turkish fields side by side in tabs.
- An inbox for contact messages, with a separate spam folder.
- Image upload, with the file type taken from the MIME type and never from the uploaded filename.

### SEO

- Canonical URLs and `hreflang` on every page, plus Open Graph and Twitter cards.
- JSON-LD (`Person`, `CreativeWork`), `sitemap.xml` and `robots.txt`.

## Screenshots

| Light theme | Case study |
|---|---|
| ![Light theme](docs/screenshots/home-light.png) | ![Case study page](docs/screenshots/case-study.png) |

| Mobile | Admin panel |
|---|---|
| <img src="docs/screenshots/mobile.png" alt="Mobile view" width="260"> | ![Admin panel](docs/screenshots/admin.png) |

Screenshots are generated, not taken by hand: `npm run screenshots` (see [Scripts](#scripts)).

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, React 19, Server Actions) |
| Language | TypeScript |
| Data | PostgreSQL, Prisma 7 (with the `pg` driver adapter) |
| i18n | next-intl |
| Styling | Tailwind CSS v4, IBM Plex Sans and Mono |
| Motion | motion (Framer Motion) |
| Auth | Session JWT signed with `jose` (HS256), passwords hashed with bcrypt |
| Validation | Zod 4 |
| Tests | Vitest (unit), Playwright (end-to-end, desktop and mobile) |
| Deployment | Docker, Caddy (automatic HTTPS), GitHub Actions, Hetzner VPS |

## Architecture notes

- **Static pages backed by a database.** Public pages are generated at build time (SSG) from PostgreSQL, so the database must be running and seeded when `next build` runs. Admin edits call `revalidatePath`, so changes appear without a rebuild.
- **One middleware for two concerns.** `src/proxy.ts` (Next 16's middleware) protects `/admin` and handles locale routing in the same file. `/admin` sits outside the locale segment and has its own root layout.
- **Bilingual content as paired columns** (`titleTr` / `titleEn`). The `l(entity, "title", locale)` helper picks the right one. UI strings live in `messages/*.json`.
- **Some content lives in code, not in the database.** Project diagrams (`src/content/diagrams.ts`) and publications (`src/content/publications.ts`) change rarely. Keeping them in code means changes go through git review and need no admin forms or migrations.
- **Security headers** are set in `next.config.ts`: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `frame-ancestors 'none'`. The CSP follows Next's "without nonces" approach, because a per-request nonce would force every page to render dynamically and give up static generation.
- **Input that becomes a link is validated.** URL fields accept only `http(s)://` or site-relative paths. This rejects `javascript:` URLs and protocol-relative `//host` URLs, closing off stored XSS through the admin panel.

```text
src/
  app/(site)/[locale]/   public pages (home, projects, case study)
  app/(admin)/admin/     admin panel
  actions/               Server Actions (auth, CRUD, contact, upload)
  components/site/       public UI
  components/diagrams/   hero system map and project figures
  content/               diagrams and publications kept in code
  lib/                   auth, validation, SEO, spam scoring, rate limiting
prisma/                  schema, migrations, seed
tests/unit/              Vitest
tests/e2e/               Playwright
scripts/screenshots.ts   README screenshot generator
```

## Getting started

Requirements: Node.js 22+ and Docker.

```bash
npm run db:up                  # PostgreSQL on localhost:5434
npm install                    # also runs prisma generate
cp .env.example .env           # then set AUTH_SECRET and the admin credentials
npm run db:migrate
npm run db:seed
npm run dev
```

To generate an `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

- Site: <http://localhost:3000> (redirects to `/tr` or `/en`)
- Admin: <http://localhost:3000/admin>, logging in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`
- Database UI: `npm run db:studio`

## Testing

```bash
npm test                 # unit tests (Vitest)
npm run build            # end-to-end tests run against the production build
npm run test:e2e         # Playwright, desktop and mobile viewports
```

The unit tests cover the spam scorer, the rate limiter, the validation schemas (including URL safety) and the SEO and content helpers.

The end-to-end tests check that:

- both locales render and the language toggle works;
- an unknown project returns a real `404`;
- contact form validation works;
- the CV and certificate files exist;
- the security headers are present;
- `/admin` requires a session.

Writing the tests turned up three bugs, all fixed:

- the admin skill form could not save the *Data & AI* category;
- `//host` URLs passed as site paths;
- an unknown project returned `200` instead of `404`.

## Deployment

A push to `master` runs the GitHub Actions workflow:

1. **check:** type check, lint and unit tests, then a build against a seeded PostgreSQL service container, then the Playwright suite.
2. **deploy:** runs only if *check* passes. It connects over SSH with a key that is locked to a single deploy script (`command=` in `authorized_keys`), and the server runs `git pull && ./deploy.sh`.
3. **health check:** retries `https://yavuzcelik.com/tr` until it returns `200`.

`deploy.sh` starts PostgreSQL, applies migrations and the seed, builds the app image with database access (required for SSG), then starts the app and Caddy. Caddy gets and renews the TLS certificate and serves uploaded images straight from a volume.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit tests |
| `npm run test:e2e` | End-to-end tests (requires a build) |
| `npm run screenshots` | Regenerates `docs/screenshots` from the live site; set `SITE=http://localhost:3000` to use a local server, which also captures the admin panel |
| `npm run db:up` / `db:migrate` / `db:seed` / `db:studio` | Database helpers |

## License

© Yavuz Çelik. The code is public for reference. The content (text, CV and images) is not licensed for reuse.
