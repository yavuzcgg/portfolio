import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const isDev = process.env.NODE_ENV === "development";

// Nonce'suz CSP: nonce her istekte değişir ve sayfaları dinamik render'a
// zorlar; public sayfalar SSG olduğu için Next'in "Without Nonces" yolu
// seçildi. 'unsafe-inline' script, tema ve JSON-LD satır içi betikleri için
// gerekli. 'unsafe-eval' yalnız geliştirmede (React hata ayıklama araçları).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.public.blob.vercel-storage.com",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Tarayıcı bu alan adına 2 yıl boyunca yalnız HTTPS ile gelir
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // frame-ancestors'u desteklemeyen eski tarayıcılar için
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  // Docker/VPS dağıtımı için: .next/standalone altında minimal server.js üretir
  output: "standalone",
  // "X-Powered-By: Next.js" sunucuda ne çalıştığını gereksiz yere ilan eder
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
