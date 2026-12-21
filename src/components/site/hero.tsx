import { Download } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { PlayInView } from "@/components/motion/reveal";
import { Flow } from "@/components/diagrams/flow";
import { HERO_FLOW } from "@/components/diagrams/system-map/scene";
import { SystemMap } from "@/components/diagrams/system-map/system-map";
import { Arrow, arrowLink, button } from "./ui";

// İsim, rol, tanıtım ve CTA'lar animasyonsuz gelir: sayfanın asıl içeriği
// ilk boyamada görünür olmalı (LCP). Yalnız künye ve şema yumuşakça belirir
// (.rise — CSS, hydration beklemez).
const order = (i: number) => ({ "--rise-i": i }) as React.CSSProperties;

export async function Hero({
  locale,
  title,
  subtitle,
  tagline,
  current,
}: {
  locale: Locale;
  title: string;
  subtitle: string;
  tagline?: string | null;
  /** Devam eden pozisyonlar (deneyim kayıtlarından) */
  current: { role: string; company: string }[];
}) {
  const [t, tFigure] = await Promise.all([
    getTranslations("hero"),
    getTranslations("figure"),
  ]);

  return (
    <section className="border-b border-border-token">
      <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-12 px-6 pb-16 pt-28 md:px-8 md:pt-32 lg:min-h-[46rem] lg:grid-cols-12 lg:items-center lg:pb-20">
        <div className="lg:col-span-5">
          <h1 className="font-heading text-[clamp(2.75rem,10vw,4.5rem)] font-medium leading-none tracking-[-0.035em] text-text-primary">
            {title}
          </h1>
          <p className="mt-4 text-xl text-text-secondary md:text-2xl">
            {subtitle}
          </p>

          {tagline ? (
            <p className="mt-6 max-w-md leading-relaxed text-text-body">
              {tagline}
            </p>
          ) : null}

          <div className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-3">
            <a href="#projects" className={button.primary}>
              {t("ctaProjects")}
            </a>
            <a
              href={`/cv/yavuz-celik-cv-${locale}.pdf`}
              target="_blank"
              rel="noopener"
              className={button.secondary}
            >
              {t("ctaCv")}
              <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a href="#contact" className={`${arrowLink} h-11 text-[15px]`}>
              {t("ctaContact")}
              <Arrow />
            </a>
          </div>

          <dl
            className="rise mt-12 grid gap-y-3 border-t border-border-token pt-6 text-sm"
            style={order(1)}
          >
            {current.length > 0 ? (
              <div className="grid grid-cols-[4.5rem_1fr] gap-x-4">
                <dt className="label pt-0.5 text-text-secondary">{t("now")}</dt>
                <dd className="space-y-1">
                  {current.map((item) => (
                    <p key={`${item.role}-${item.company}`}>
                      <span className="text-text-primary">{item.role}</span>
                      <span className="text-text-secondary"> · {item.company}</span>
                    </p>
                  ))}
                </dd>
              </div>
            ) : null}
            <div className="grid grid-cols-[4.5rem_1fr] gap-x-4">
              <dt className="label pt-0.5 text-text-secondary">{t("focusLabel")}</dt>
              <dd className="text-text-body">{t("focus")}</dd>
            </div>
          </dl>
        </div>

        <figure className="rise lg:col-span-7">
          {/* Geniş ekran: perspektifli şema. Dar ekran: aynı katmanların düz akışı. */}
          <div className="hidden md:block">
            <SystemMap
              locale={locale}
              label={t("figAlt")}
              traceLabel={t("trace")}
            />
          </div>
          <PlayInView className="figure-plate px-4 py-5 md:hidden">
            <Flow spec={HERO_FLOW} locale={locale} />
          </PlayInView>
          <figcaption className="mt-3 flex items-baseline gap-3 text-[13px] leading-relaxed text-text-secondary">
            <span className="label shrink-0 text-accent">
              {tFigure("label")} 1
            </span>
            <span>{t("figCaption")}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
