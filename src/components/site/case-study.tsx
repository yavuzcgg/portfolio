import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { ProjectFigure } from "@/components/diagrams/figure";
import { Prose } from "./prose";
import { Arrow, arrowLink, pad2, TechList } from "./ui";

export type CaseStudyData = {
  slug: string;
  title: string;
  summary: string;
  highlight: string | null;
  categoryLabel: string;
  techStack: string[];
  /** Açıklamanın ilk iki bölümü (Problem, Çözüm) — başlık metniyle birlikte */
  notes: { heading: string; body: string }[];
};

/**
 * Öne çıkan proje: başlık ve özet, mimari figürü, altında problem / çözüm.
 * Teknoloji listesi en sonda ve ikincil.
 */
export function CaseStudy({
  project,
  index,
  locale,
  figureLabel,
  stackLabel,
  readLabel,
}: {
  project: CaseStudyData;
  index: number;
  locale: Locale;
  figureLabel: string;
  stackLabel: string;
  readLabel: string;
}) {
  const href = `/projects/${project.slug}`;

  return (
    <article className="border-t border-border-token pt-10 md:pt-14">
      <div className="grid gap-x-8 gap-y-4 lg:grid-cols-12">
        <div className="lg:col-span-3 lg:pt-1.5">
          <p className="label text-text-secondary">
            <span className="text-accent">{pad2(index)}</span> /{" "}
            {project.categoryLabel}
          </p>
          {project.highlight ? (
            <p className="mt-2 max-w-[16rem] font-mono text-xs leading-relaxed text-text-secondary">
              {project.highlight}
            </p>
          ) : null}
        </div>
        <div className="lg:col-span-9">
          <h3 className="font-heading text-2xl font-medium tracking-[-0.015em] text-text-primary md:text-[1.75rem] md:leading-tight">
            <Link href={href} className="link-underline">
              {project.title}
            </Link>
          </h3>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-text-body">
            {project.summary}
          </p>
        </div>
      </div>

      <ProjectFigure
        slug={project.slug}
        locale={locale}
        label={figureLabel}
        className="mt-8 md:mt-10"
      />

      <div className="mt-8 grid gap-x-8 gap-y-8 lg:grid-cols-12">
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 lg:col-span-9 lg:col-start-4">
          {project.notes.map((note) => (
            <div key={note.heading}>
              <h4 className="label text-text-secondary">{note.heading}</h4>
              <Prose className="mt-2 text-[15px] text-text-body">
                {note.body}
              </Prose>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:col-span-9 lg:col-start-4">
          <TechList items={project.techStack} label={stackLabel} />
          <Link href={href} className={`${arrowLink} ml-auto shrink-0 text-[15px]`}>
            {readLabel}
            <Arrow />
          </Link>
        </div>
      </div>
    </article>
  );
}
