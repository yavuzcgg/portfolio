import { FileBadge } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SELF_AUTHOR, type Publication } from "@/content/publications";
import { Arrow, arrowLink } from "./ui";

/**
 * Yayın listesi: tarih sol kenar kolonunda, künye sağda — deneyim zaman
 * çizgisiyle aynı ızgara. Kendi adım yazar listesinde vurgulu.
 */
export function Publications({
  items,
  locale,
  labels,
}: {
  items: Publication[];
  locale: Locale;
  labels: { certificate: string; project: string };
}) {
  return (
    <ol className="border-t border-border-token">
      {items.map((pub) => (
        <li
          key={pub.id}
          className="grid gap-x-8 gap-y-2 border-b border-border-token py-6 lg:grid-cols-12 md:py-8"
        >
          <p className="font-mono text-[13px] text-text-secondary lg:col-span-3 lg:pt-1">
            {pub.dateLabel[locale]}
          </p>
          <div className="lg:col-span-9">
            <h3 className="max-w-3xl font-heading text-lg font-medium leading-snug text-text-primary md:text-xl">
              {pub.title}
            </h3>
            <p className="mt-2 text-[15px] text-text-secondary">
              {pub.authors.map((name, i) => (
                <span key={name}>
                  {i > 0 ? ", " : null}
                  {name === SELF_AUTHOR ? (
                    <span className="text-text-primary">{name}</span>
                  ) : (
                    name
                  )}
                </span>
              ))}
            </p>
            <p className="mt-1 max-w-3xl text-[15px] leading-relaxed text-text-body">
              {pub.venue}
              <span className="text-text-secondary"> · {pub.place[locale]}</span>
            </p>
            {pub.certificateUrl || pub.projectSlug ? (
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                {pub.certificateUrl ? (
                  <a
                    href={pub.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={arrowLink}
                  >
                    <FileBadge className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    {labels.certificate}
                  </a>
                ) : null}
                {pub.projectSlug ? (
                  <Link href={`/projects/${pub.projectSlug}`} className={arrowLink}>
                    {labels.project}
                    <Arrow />
                  </Link>
                ) : null}
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
