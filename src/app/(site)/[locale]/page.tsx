import { Building2, MapPin } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getSettings } from "@/data/settings";
import { getAllProjects } from "@/data/projects";
import { getSkillsByCategory } from "@/data/skills";
import { getExperiences } from "@/data/experience";
import { getProjectDiagram } from "@/content/diagrams";
import { getPublications } from "@/content/publications";
import { l } from "@/lib/locale";
import { firstParagraph, parseSections } from "@/lib/project-content";
import { jsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";
import { Hero } from "@/components/site/hero";
import { SectionHeader } from "@/components/site/section-header";
import { StatCounter } from "@/components/site/stat-counter";
import { Capabilities, type Capability } from "@/components/site/capabilities";
import { CaseStudy } from "@/components/site/case-study";
import { ProjectIndex } from "@/components/site/project-index";
import {
  ExperienceTimeline,
  type ExperienceItem,
} from "@/components/site/experience-timeline";
import { ContactForm } from "@/components/site/contact-form";
import { Publications } from "@/components/site/publications";
import { GithubIcon, LinkedinIcon } from "@/components/site/brand-icons";
import { Arrow, arrowLink } from "@/components/site/ui";
import { Reveal } from "@/components/motion/reveal";

export const revalidate = 3600;

const CATEGORY_ORDER = [
  "BACKEND",
  "INTEGRATION",
  "DATABASE",
  "FRONTEND",
  "MOBILE",
  "DESKTOP",
  "DATA_AI",
  "DEVOPS",
  "SECURITY",
] as const;

const section = "scroll-mt-16 border-t border-border-token py-20 md:py-28";
const container = "mx-auto max-w-6xl px-6 md:px-8";
/** Bölüm başlığıyla aynı ızgarada içerik kolonu (sol kenar kolonu boş kalır) */
const contentColumn = "lg:col-span-9 lg:col-start-4";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!hasLocale(routing.locales, rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const intlLocale = locale === "tr" ? "tr-TR" : "en-US";

  const [settings, projects, skillsMap, experiences, t] = await Promise.all([
    getSettings(),
    getAllProjects(),
    getSkillsByCategory(),
    getExperiences(),
    getTranslations(),
  ]);

  const capabilities: Capability[] = CATEGORY_ORDER.filter((c) =>
    skillsMap.has(c),
  ).map((category) => ({
    category,
    label: t(`skills.categories.${category}`),
    description: t(`skills.descriptions.${category}`),
    skills: (skillsMap.get(category) ?? []).map((s) => s.name),
  }));

  const periodFormat = new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const now = new Date();
  const experienceItems: ExperienceItem[] = experiences.map((exp) => {
    const end = exp.endDate ?? now;
    // Başlangıç ve bitiş ayı dahil
    const months =
      (end.getUTCFullYear() - exp.startDate.getUTCFullYear()) * 12 +
      (end.getUTCMonth() - exp.startDate.getUTCMonth()) +
      1;
    const duration = [
      months >= 12
        ? t("experience.years", { count: Math.floor(months / 12) })
        : null,
      months % 12 > 0 ? t("experience.months", { count: months % 12 }) : null,
    ]
      .filter(Boolean)
      .join(" ");

    return {
      id: exp.id,
      company: exp.company,
      role: l(exp, "role", locale),
      description: l(exp, "description", locale),
      location: exp.location,
      period: `${periodFormat.format(exp.startDate)} — ${
        exp.endDate ? periodFormat.format(exp.endDate) : t("experience.present")
      }`,
      duration,
    };
  });

  const category = (value: string) =>
    t(`projects.categories.${value}`).toLocaleUpperCase(intlLocale);

  const statusLabel = (value: string) =>
    value === "IN_PROGRESS"
      ? t(`projects.statuses.${value}`).toLocaleUpperCase(intlLocale)
      : null;

  const work = projects.filter((p) => p.kind === "WORK");
  const sideProjects = projects.filter((p) => p.kind === "PERSONAL");
  const featured = work.filter((p) => p.featured);
  const rest = work.filter((p) => !p.featured);
  const publications = getPublications();

  // Bölüm numaraları: yan proje bölümü yalnız yayında yan proje varken
  // görünür, sonraki bölümler kendiliğinden kayar
  let sectionCount = 3;
  const sideIndex = sideProjects.length > 0 ? ++sectionCount : null;
  const experienceIndex = ++sectionCount;
  const publicationsIndex = publications.length > 0 ? ++sectionCount : null;
  const contactIndex = ++sectionCount;

  // Figür numaraları sayfa boyunca sıralı: 1 hero'da, devamı diyagramı olan projelerde
  let figureCount = 1;
  const caseStudies = featured.map((project) => ({
    figure: getProjectDiagram(project.slug) ? ++figureCount : null,
    data: {
      slug: project.slug,
      title: l(project, "title", locale),
      summary: l(project, "summary", locale),
      highlight: l(project, "highlight", locale) || null,
      categoryLabel: category(project.category),
      techStack: project.techStack,
      notes: parseSections(l(project, "description", locale))
        .sections.slice(0, 2)
        .map((s) => ({
          heading: s.heading.toLocaleUpperCase(intlLocale),
          body: firstParagraph(s.body),
        })),
    },
  }));

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    url: `${SITE_URL}/${locale}`,
    jobTitle: l(settings, "heroSubtitle", locale),
    description: l(settings, "metaDesc", locale) || undefined,
    sameAs: [settings.githubUrl, settings.linkedinUrl].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(person)} />

      <Hero
        locale={locale}
        title={l(settings, "heroTitle", locale)}
        subtitle={l(settings, "heroSubtitle", locale)}
        tagline={l(settings, "tagline", locale) || null}
        current={experiences
          .filter((exp) => !exp.endDate)
          .map((exp) => ({
            role: l(exp, "role", locale),
            company: exp.company,
          }))}
      />

      {/* About */}
      <section
        id="about"
        aria-labelledby="about-title"
        className="scroll-mt-16 py-20 md:py-28"
      >
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="about-title"
              index={1}
              label={t("about.label")}
              title={t("about.title")}
              subtitle={t("about.subtitle")}
            />
          </Reveal>
          <Reveal className="mt-10 grid lg:mt-14 lg:grid-cols-12 lg:gap-x-8">
            <div className={contentColumn}>
              <p className="max-w-2xl text-lg leading-relaxed text-text-body">
                {l(settings, "about", locale)}
              </p>
              <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-secondary">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  {t("about.location")}
                </span>
                <span className="flex items-center gap-1.5">
                  <Building2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  {t("about.company")}
                </span>
              </p>
              <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-x-6 border-t border-border-token pt-6">
                <StatCounter
                  value={settings.statsYears}
                  label={t("about.statsYears")}
                />
                <StatCounter
                  value={settings.statsProjects}
                  label={t("about.statsProjects")}
                />
                <StatCounter
                  value={settings.statsUsers}
                  label={t("about.statsUsers")}
                />
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" aria-labelledby="skills-title" className={section}>
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="skills-title"
              index={2}
              label={t("skills.label")}
              title={t("skills.title")}
              subtitle={t("skills.subtitle")}
            />
          </Reveal>
          <Reveal className="mt-10 grid lg:mt-14 lg:grid-cols-12 lg:gap-x-8">
            <div className={contentColumn}>
              <Capabilities groups={capabilities} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" aria-labelledby="projects-title" className={section}>
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="projects-title"
              index={3}
              label={t("projects.label")}
              title={t("projects.title")}
              subtitle={t("projects.subtitle")}
            />
          </Reveal>

          <div className="mt-10 space-y-14 md:space-y-20 lg:mt-14">
            {caseStudies.map(({ data, figure }, i) => (
              <Reveal key={data.slug}>
                <CaseStudy
                  project={data}
                  index={i + 1}
                  locale={locale}
                  figureLabel={`${t("figure.label")} ${figure}`}
                  stackLabel={t("projects.stack")}
                  readLabel={t("projects.readCase")}
                />
              </Reveal>
            ))}
          </div>

          {rest.length > 0 ? (
            <Reveal className="mt-16 md:mt-24">
              <h3 className="label mb-4 text-text-secondary">
                {t("projects.more").toLocaleUpperCase(intlLocale)}
              </h3>
              <ProjectIndex
                headingLevel="h4"
                startIndex={featured.length + 1}
                items={rest.map((project) => ({
                  slug: project.slug,
                  title: l(project, "title", locale),
                  summary: l(project, "summary", locale),
                  categoryLabel: category(project.category),
                  statusLabel: statusLabel(project.status),
                  techStack: project.techStack,
                }))}
              />
            </Reveal>
          ) : null}

          <p className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
            <Link href="/projects" className={arrowLink}>
              {t("projects.viewAll")}
              <Arrow />
            </Link>
            {settings.githubUrl ? (
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={arrowLink}
              >
                {t("projects.moreOnGithub")}
                <Arrow />
              </a>
            ) : null}
          </p>
        </div>
      </section>

      {/* Side projects */}
      {sideIndex ? (
        <section id="side-projects" aria-labelledby="side-title" className={section}>
          <div className={container}>
            <Reveal>
              <SectionHeader
                id="side-title"
                index={sideIndex}
                label={t("projects.sideLabel")}
                title={t("projects.sideTitle")}
                subtitle={t("projects.sideSubtitle")}
              />
            </Reveal>
            <Reveal className="mt-10 lg:mt-14">
              <ProjectIndex
                headingLevel="h3"
                items={sideProjects.map((project) => ({
                  slug: project.slug,
                  title: l(project, "title", locale),
                  summary: l(project, "summary", locale),
                  categoryLabel: category(project.category),
                  statusLabel: statusLabel(project.status),
                  techStack: project.techStack,
                }))}
              />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Experience */}
      <section
        id="experience"
        aria-labelledby="experience-title"
        className={section}
      >
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="experience-title"
              index={experienceIndex}
              label={t("experience.label")}
              title={t("experience.title")}
            />
          </Reveal>
          <Reveal className="mt-10 lg:mt-14">
            <ExperienceTimeline items={experienceItems} />
          </Reveal>
        </div>
      </section>

      {/* Publications */}
      {publicationsIndex ? (
        <section
          id="publications"
          aria-labelledby="publications-title"
          className={section}
        >
          <div className={container}>
            <Reveal>
              <SectionHeader
                id="publications-title"
                index={publicationsIndex}
                label={t("publications.label")}
                title={t("publications.title")}
                subtitle={t("publications.subtitle")}
              />
            </Reveal>
            <Reveal className="mt-10 lg:mt-14">
              <Publications
                items={publications}
                locale={locale}
                labels={{
                  certificate: t("publications.certificate"),
                  project: t("publications.project"),
                }}
              />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Contact */}
      <section id="contact" aria-labelledby="contact-title" className={section}>
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="contact-title"
              index={contactIndex}
              label={t("contact.label")}
              title={t("contact.title")}
              subtitle={t("contact.subtitle")}
            />
          </Reveal>
          <Reveal className="mt-10 grid gap-x-8 gap-y-10 lg:mt-14 lg:grid-cols-12">
            <div className="lg:col-span-4 lg:col-start-4">
              {settings.email ? (
                <>
                  <p className="label text-text-secondary">
                    {t("contact.emailLabel")}
                  </p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="link-underline mt-2 inline-block py-0.5 font-mono text-[15px] text-text-primary"
                  >
                    {settings.email}
                  </a>
                </>
              ) : null}
              <ul className="mt-6 space-y-3 text-[15px]">
                {settings.githubUrl ? (
                  <li>
                    <a
                      href={settings.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={arrowLink}
                    >
                      <GithubIcon className="size-4" />
                      GitHub
                      <Arrow />
                    </a>
                  </li>
                ) : null}
                {settings.linkedinUrl ? (
                  <li>
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={arrowLink}
                    >
                      <LinkedinIcon className="size-4" />
                      LinkedIn
                      <Arrow />
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
            <div className="relative lg:col-span-5">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
