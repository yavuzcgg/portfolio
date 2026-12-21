import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { fontVariables } from "@/lib/fonts";
import { getSettings } from "@/data/settings";
import { l } from "@/lib/locale";
import {
  localizedAlternates,
  OG_IMAGE,
  ogLocale,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import { Providers } from "@/components/site/providers";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { BackToTop } from "@/components/site/back-to-top";
import "@/app/globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) return {};
  const locale = rawLocale as Locale;
  const settings = await getSettings();
  const title = `${SITE_NAME} — Full Stack .NET Developer`;
  const description = l(settings, "metaDesc", locale) || undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s | ${SITE_NAME}`,
    },
    description,
    // Alt sayfalar kendi alternates/openGraph değerini verir (bkz. lib/seo.ts)
    alternates: localizedAlternates("/", locale),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: ogLocale(locale),
      url: `/${locale}`,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [settings, t, messages] = await Promise.all([
    getSettings(),
    getTranslations(),
    getMessages(),
  ]);
  // İstemciye yalnız client component'lerin kullandığı çeviriler gider
  const clientMessages = { nav: messages.nav, contact: messages.contact };

  return (
    // data-scroll-behavior: Next 16'da sayfa geçişlerinde smooth scroll'u
    // kapatmak için gerekli (yalnız sayfa içi bağlantılar yumuşak kayar).
    <html
      lang={locale}
      className="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className={`${fontVariables} antialiased`}>
        {/* Scroll reveal'ın gizli başlangıç durumu yalnız JS çalışıyorsa
            uygulanır (globals.css: html[data-js]); boyamadan önce işaretlenir. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.dataset.js=''",
          }}
        />
        <NextIntlClientProvider messages={clientMessages}>
          <Providers>
            <a href="#main" className="skip-link">
              {t("nav.skipToContent")}
            </a>
            <Navbar />
            <main id="main">{children}</main>
            <Footer
              rights={t("footer.rights")}
              emailLabel={t("footer.email")}
              email={settings.email}
              githubUrl={settings.githubUrl}
              linkedinUrl={settings.linkedinUrl}
            />
            <BackToTop />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
