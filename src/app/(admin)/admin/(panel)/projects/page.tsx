import Link from "next/link";
import { CircleCheck, Pencil, Plus, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteProject } from "@/actions/projects";
import { DeleteButton } from "@/components/admin/delete-button";
import { CATEGORY_LABELS } from "@/components/admin/form-controls";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [projects, { saved }] = await Promise.all([
    prisma.project.findMany({ orderBy: { sortOrder: "asc" } }),
    searchParams,
  ]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          Projeler
        </h1>
        <Link
          href="/admin/projects/new"
          className="flex h-10 items-center gap-2 rounded-md bg-btn-primary-bg px-5 text-sm font-medium text-btn-primary-fg transition-transform duration-150 hover:opacity-90 active:translate-y-px"
        >
          <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
          Yeni Proje
        </Link>
      </div>

      {saved ? (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-lg border border-success/40 p-3 text-sm text-success"
        >
          <CircleCheck className="size-4 shrink-0" strokeWidth={2} />
          Proje kaydedildi.
        </p>
      ) : null}

      <div className="relative mt-6 overflow-x-auto rounded-lg border border-border-token bg-surface-2">
        <table className="w-full text-left text-sm md:min-w-[640px]">
          <thead>
            <tr className="border-b border-border-token text-text-secondary">
              <th className="hidden px-5 py-3 font-medium sm:table-cell">Sıra</th>
              <th className="px-5 py-3 font-medium">Başlık</th>
              <th className="hidden px-5 py-3 font-medium md:table-cell">Kategori</th>
              <th className="hidden px-5 py-3 font-medium sm:table-cell">Durum</th>
              <th className="hidden px-5 py-3 font-medium lg:table-cell">Güncelleme</th>
              <th className="px-5 py-3 font-medium">
                <span className="sr-only">Aksiyonlar</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-token">
            {projects.map((project) => (
              <tr key={project.id} className="text-text-body">
                <td className="hidden tabular-nums px-5 py-3.5 sm:table-cell">{project.sortOrder}</td>
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-2 font-medium text-text-primary">
                    {project.featured && (
                      <Star
                        className="size-3.5 shrink-0 text-accent"
                        strokeWidth={2}
                        aria-label="Öne çıkan"
                      />
                    )}
                    {project.titleTr}
                  </span>
                  <span className="font-mono text-xs text-text-tertiary">
                    /{project.slug}
                  </span>
                  {!project.published ? (
                    <span className="ml-2 text-xs text-text-secondary sm:hidden">
                      · Taslak
                    </span>
                  ) : null}
                </td>
                <td className="hidden px-5 py-3.5 text-xs md:table-cell">
                  {CATEGORY_LABELS[project.category] ?? project.category}
                </td>
                <td className="hidden px-5 py-3.5 sm:table-cell">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      project.published
                        ? "bg-success/15 text-success"
                        : "bg-surface-3 text-text-secondary"
                    }`}
                  >
                    {project.published ? "Yayında" : "Taslak"}
                  </span>
                </td>
                <td className="hidden px-5 py-3.5 font-mono text-xs text-text-secondary lg:table-cell">
                  {new Intl.DateTimeFormat("tr-TR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(project.updatedAt)}
                </td>
                <td className="px-2 py-3.5 sm:px-5">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/projects/${project.id}`}
                      aria-label={`${project.titleTr} düzenle`}
                      className="flex size-9 items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-surface-3 hover:text-text-primary"
                    >
                      <Pencil className="size-4" strokeWidth={1.75} />
                    </Link>
                    <DeleteButton
                      action={deleteProject.bind(null, project.id)}
                      confirmText={`"${project.titleTr}" silinsin mi? Bu işlem geri alınamaz.`}
                      label={`${project.titleTr} sil`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
