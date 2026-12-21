import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { pad2 } from "./ui";

export type ProjectIndexItem = {
  slug: string;
  title: string;
  summary: string;
  categoryLabel: string;
  /** "Geliştiriliyor" gibi durum etiketi; yayındaki projelerde yok */
  statusLabel?: string | null;
  techStack: string[];
};

/** Kompakt proje listesi: satır başına bir proje, kart değil indeks. */
export function ProjectIndex({
  items,
  startIndex = 1,
  headingLevel: Heading = "h2",
}: {
  items: ProjectIndexItem[];
  /** Numaralandırmanın başlangıcı (öne çıkanlardan sonra devam eder) */
  startIndex?: number;
  /** Listenin durduğu yere göre: sayfa başlığının altında h2, bölüm başlığının altında h3, alt başlığın altında h4 */
  headingLevel?: "h2" | "h3" | "h4";
}) {
  return (
    <ol className="border-t border-border-token">
      {items.map((project, i) => (
        <li key={project.slug} className="border-b border-border-token">
          <Link
            href={`/projects/${project.slug}`}
            className="group grid gap-x-8 gap-y-2 py-5 transition-colors duration-200 md:grid-cols-12 md:items-baseline md:py-6"
          >
            <p className="label text-text-secondary md:col-span-3">
              <span className="text-accent">{pad2(startIndex + i)}</span> /{" "}
              {project.categoryLabel}
              {project.statusLabel ? (
                <span className="text-signal"> · {project.statusLabel}</span>
              ) : null}
            </p>
            <div className="md:col-span-8">
              <Heading className="font-heading text-lg font-medium leading-snug text-text-primary">
                <span className="link-underline group-hover:bg-size-[100%_1px]">
                  {project.title}
                </span>
              </Heading>
              <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-text-secondary">
                {project.summary}
              </p>
              <p className="mt-2 font-mono text-xs text-text-secondary">
                {project.techStack.slice(0, 4).join(" · ")}
              </p>
            </div>
            <ArrowUpRight
              className="hidden size-5 justify-self-end text-text-tertiary transition-[color,transform] duration-200 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text-primary md:col-span-1 md:block"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ol>
  );
}
