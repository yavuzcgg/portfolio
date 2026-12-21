import { getProjectDiagram, tx } from "@/content/diagrams";
import type { Locale } from "@/i18n/routing";
import { PlayInView } from "@/components/motion/reveal";
import { Flow } from "./flow";

/** Numaralı, altyazılı figür levhası. İçindeki animasyonlar yalnız görünürken çalışır. */
export function Figure({
  label,
  caption,
  children,
  className,
}: {
  /** "FIG. 2" gibi — numaralandırma sayfaya ait */
  label: string;
  caption: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      <PlayInView className="figure-plate px-4 py-6 sm:px-6 md:px-8 md:py-9">
        {children}
      </PlayInView>
      <figcaption className="mt-3 flex items-baseline gap-3 text-[13px] leading-relaxed text-text-secondary">
        <span className="label shrink-0 text-accent">{label}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

/** Projenin diyagramı tanımlıysa figür olarak basar; yoksa hiçbir şey basmaz. */
export function ProjectFigure({
  slug,
  locale,
  label,
  className,
}: {
  slug: string;
  locale: Locale;
  label: string;
  className?: string;
}) {
  const spec = getProjectDiagram(slug);
  if (!spec) return null;

  return (
    <Figure
      label={label}
      caption={tx(spec.caption, locale)}
      className={className}
    >
      <Flow spec={spec} locale={locale} />
    </Figure>
  );
}
