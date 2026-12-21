import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getAllProjects } from "@/data/projects";
import { l } from "@/lib/locale";
import { localizedAlternates, OG_IMAGE, ogLocale, SITE_NAME } from "@/lib/seo";
import { SectionHeader } from "@/components/site/section-header";
import { ProjectIndex } from "@/components/site/project-index";
import { Reveal } from "@/components/motion/reveal";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) return {};
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "projects" });
  const title = t("allTitle");
  const description = t("allSubtitle");

  return {
    title,
    description,
    alternates: localizedAlternates("/projects", locale),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: ogLocale(locale),
      url: `/${locale}/projects`,
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const [projects, t] = await Promise.all([
    getAllProjects(),
    getTranslations("projects"),
  ]);

  const intlLocale = locale === "tr" ? "tr-TR" : "en-US";
  const toItem = (project: (typeof projects)[number]) => ({
    slug: project.slug,
    title: l(project, "title", locale),
    summary: l(project, "summary", locale),
    categoryLabel: t(`categories.${project.category}`).toLocaleUpperCase(intlLocale),
    statusLabel:
      project.status === "IN_PROGRESS"
        ? t(`statuses.${project.status}`).toLocaleUpperCase(intlLocale)
        : null,
    techStack: project.techStack,
  });
  const work = projects.filter((p) => p.kind === "WORK");
  const side = projects.filter((p) => p.kind === "PERSONAL");

  return (
    <div className="mx-auto max-w-6xl px-6 pb-20 pt-28 md:px-8 md:pb-28 md:pt-36">
      <Reveal>
        <SectionHeader
          as="h1"
          label={t("label")}
          title={t("allTitle")}
          subtitle={t("allSubtitle")}
        />
      </Reveal>
      {side.length === 0 ? (
        <Reveal className="mt-10 lg:mt-14">
          <ProjectIndex items={work.map(toItem)} />
        </Reveal>
      ) : (
        // İki grup varken grup başlıkları h2, proje adları h3
        <>
          <Reveal className="mt-10 lg:mt-14">
            <h2 className="label mb-4 text-text-secondary">
              {t("workHeading").toLocaleUpperCase(intlLocale)}
            </h2>
            <ProjectIndex headingLevel="h3" items={work.map(toItem)} />
          </Reveal>
          <Reveal className="mt-16 md:mt-20">
            <h2 className="label mb-4 text-text-secondary">
              {t("sideLabel")}
            </h2>
            <ProjectIndex headingLevel="h3" items={side.map(toItem)} />
          </Reveal>
        </>
      )}
    </div>
  );
}
