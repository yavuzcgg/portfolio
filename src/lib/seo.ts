import { routing, type Locale } from "@/i18n/routing";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "Yavuz Çelik";

/** Paylaşım görseli — public/og.png (1200×630) */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630 };

export const ogLocale = (locale: Locale) => (locale === "tr" ? "tr_TR" : "en_US");

/**
 * Bir sayfanın canonical adresi ve dil karşılıkları.
 * `path` locale'siz verilir: "/" veya "/projects/formreader".
 * (Layout'taki alternates alt sayfalara miras kaldığı için her sayfa
 *  kendi yolunu vermeli — yoksa hreflang ana sayfayı gösterir.)
 */
export function localizedAlternates(path: string, locale: Locale) {
  const suffix = path === "/" ? "" : path;
  return {
    canonical: `/${locale}${suffix}`,
    languages: {
      ...Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}${suffix}`]),
      ),
      "x-default": `/${routing.defaultLocale}${suffix}`,
    },
  };
}

/** JSON-LD <script> içeriği; "<" kaçışlanır (Next.js JSON-LD kılavuzu) */
export function jsonLd(data: Record<string, unknown>) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
