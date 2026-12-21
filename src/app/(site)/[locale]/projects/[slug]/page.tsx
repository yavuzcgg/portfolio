import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import {
  getAdjacentProjects,
  getAllProjects,
  getProjectBySlug,
} from "@/data/projects";
import { l } from "@/lib/locale";
import { parseSections } from "@/lib/project-content";
import {
  jsonLd,
  localizedAlternates,
  OG_IMAGE,
  ogLocale,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import { GithubIcon } from "@/components/site/brand-icons";
import { ProjectFigure } from "@/components/diagrams/figure";
import { Prose } from "@/components/site/prose";
import { Arrow, arrowLink, pad2, TechList } from "@/components/site/ui";

export const revalidate = 3600;

export async function generateStaticParams() {
  const projects = await getAllProjects();
  return routing.locales.flatMap((locale) =>
    projects.map((p) => ({ locale, slug: p.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!hasLocale(routing.locales, rawLocale)) return {};
  const locale = rawLocale as Locale;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  const title = l(project, "title", locale);
  const description = l(project, "summary", locale);
  const path = `/projects/${project.slug}`;

  return {
    title,
    description,
    alternates: localizedAlternates(path, locale),
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: ogLocale(locale),
      url: `/${locale}${path}`,
      title,
      description,
      modifiedTime: project.updatedAt.toISOString(),
      images: [OG_IMAGE],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [{ prev, next }, t, tFigure] = await Promise.all([
    getAdjacentProjects(slug),
    getTranslations("projects"),
    getTranslations("figure"),
  ]);

  const title = l(project, "title", locale);
  const summary = l(project, "summary", locale);
  const highlight = l(project, "highlight", locale);
  const { intro, sections } = parseSections(l(project, "description", locale));
  const categoryLabel = t(`categories.${project.category}`);
  const url = `${SITE_URL}/${locale}/projects/${project.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description: summary,
    url,
    inLanguage: locale,
    keywords: project.techStack.join(", "),
    dateModified: project.updatedAt.toISOString(),
    author: { "@type": "Person", name: SITE_NAME, url: `${SITE_URL}/${locale}` },
  };

  const metaLabel = "label text-text-secondary";

  return (
    <article className="mx-auto max-w-6xl px-6 pb-20 pt-28 md:px-8 md:pb-28 md:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(structuredData)}
      />

      {/* Başlık */}
      <header className="grid gap-x-8 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Link href="/projects" className={`${arrowLink} text-sm`}>
            <Arrow direction="left" />
            {t("backToProjects")}
          </Link>
        </div>
        <div className="lg:col-span-9">
          <p className="label text-accent">
            {[
              project.kind === "PERSONAL" ? t("kinds.PERSONAL") : null,
              categoryLabel,
            ]
              .filter(Boolean)
              .join(" · ")
              .toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-US")}
            {project.status === "IN_PROGRESS" ? (
              <span className="text-signal">
                {" · "}
                {t("statuses.IN_PROGRESS").toLocaleUpperCase(
                  locale === "tr" ? "tr-TR" : "en-US",
                )}
              </span>
            ) : null}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-medium tracking-[-0.02em] text-text-primary md:text-[2.75rem] md:leading-[1.08]">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-body md:text-xl md:leading-relaxed">
            {summary}
          </p>
        </div>
      </header>

      {/* Künye */}
      <dl className="mt-10 grid gap-x-8 gap-y-6 border-y border-border-token py-6 md:mt-14 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <dt className={metaLabel}>{t("category")}</dt>
          <dd className="mt-2 text-[15px] text-text-primary">{categoryLabel}</dd>
        </div>
        <div className="lg:col-span-5">
          <dt className={metaLabel}>
            {t("stack").toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-US")}
          </dt>
          <dd className="mt-2.5">
            <TechList items={project.techStack} />
          </dd>
        </div>
        {highlight ? (
          <div className="lg:col-span-4">
            <dt className={metaLabel}>{t("status")}</dt>
            <dd className="mt-2 font-mono text-[13px] leading-relaxed text-text-body">
              {highlight}
            </dd>
          </div>
        ) : null}
        {project.githubUrl || project.liveUrl ? (
          <div className="lg:col-span-12">
            <dt className={metaLabel}>{t("links")}</dt>
            <dd className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={arrowLink}
                >
                  <GithubIcon className="size-4" />
                  {t("source")}
                </a>
              ) : null}
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={arrowLink}
                >
                  <ExternalLink
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {t("live")}
                </a>
              ) : null}
            </dd>
          </div>
        ) : null}
      </dl>

      {/* Mimari figürü */}
      <ProjectFigure
        slug={project.slug}
        locale={locale}
        label={`${tFigure("label")} 1`}
        className="mt-10 md:mt-14"
      />

      {/* İçerik: solda sayfa içi gezinme, sağda bölümler */}
      <div className="mt-14 grid gap-x-8 gap-y-10 md:mt-20 lg:grid-cols-12">
        {sections.length > 1 ? (
          <nav
            aria-label={t("onThisPage")}
            className="hidden lg:col-span-3 lg:block"
          >
            <div className="sticky top-24">
              <p className={metaLabel}>{t("onThisPage")}</p>
              <ol className="mt-4 space-y-2.5 text-sm">
                {sections.map((section, i) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex min-h-6 items-baseline gap-3 text-text-secondary transition-colors duration-200 hover:text-text-primary"
                    >
                      <span className="font-mono text-xs text-text-tertiary">
                        {pad2(i + 1)}
                      </span>
                      <span className="link-underline group-hover:bg-size-[100%_1px]">
                        {section.heading}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        ) : null}

        <div className="max-w-2xl space-y-14 text-text-body lg:col-span-9 lg:col-start-4">
          {intro ? <Prose>{intro}</Prose> : null}
          {sections.map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-24"
            >
              <h2
                id={`${section.id}-title`}
                className="flex items-baseline gap-4 font-heading text-2xl font-medium tracking-tight text-text-primary"
              >
                <span className="label text-accent">{pad2(i + 1)}</span>
                {section.heading}
              </h2>
              <Prose className="mt-5">{section.body}</Prose>
            </section>
          ))}
        </div>
      </div>

      {/* Önceki / sonraki */}
      {prev || next ? (
        <nav
          aria-label={t("otherProjects")}
          className="mt-20 grid border-t border-border-token sm:grid-cols-2 md:mt-28"
        >
          {prev ? (
            <Link
              href={`/projects/${prev.slug}`}
              className="group border-b border-border-token py-6 pr-6 sm:border-b-0 sm:border-r"
            >
              <p className="label flex items-center gap-2 text-text-secondary">
                <Arrow direction="left" />
                {t("previousProject")}
              </p>
              <p className="mt-2 font-heading text-lg font-medium leading-snug text-text-primary">
                {l(prev, "title", locale)}
              </p>
            </Link>
          ) : (
            <span aria-hidden="true" className="hidden sm:block sm:border-r sm:border-border-token" />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className="group py-6 sm:pl-6 sm:text-right"
            >
              <p className="label flex items-center gap-2 text-text-secondary sm:justify-end">
                {t("nextProject")}
                <Arrow />
              </p>
              <p className="mt-2 font-heading text-lg font-medium leading-snug text-text-primary">
                {l(next, "title", locale)}
              </p>
            </Link>
          ) : null}
        </nav>
      ) : null}
    </article>
  );
}
