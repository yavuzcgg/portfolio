import Link from "next/link";
import { Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteExperience } from "@/actions/experience";
import { DeleteButton } from "@/components/admin/delete-button";
import { ExperienceForm } from "@/components/admin/experience-form";
import { SeedNotice } from "@/components/admin/form-controls";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const [items, { edit }] = await Promise.all([
    prisma.experience.findMany({ orderBy: { sortOrder: "asc" } }),
    searchParams,
  ]);

  const editing = edit ? items.find((e) => e.id === edit) : undefined;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Deneyim
      </h1>

      <div className="mt-4 max-w-3xl">
        <SeedNotice>
          Deneyim kayıtları kodda (<code className="font-mono text-xs">prisma/seed.ts</code>) da
          tutuluyor; şirket ve rol adı aynı kalan kayıtlar her deploy&apos;da oradan
          yeniden yazılıyor.
        </SeedNotice>
      </div>

      <div className="mt-6">
        <ExperienceForm key={editing?.id ?? "new"} item={editing} />
        {editing ? (
          <p className="mt-2 text-xs text-text-secondary">
            &quot;{editing.company}&quot; düzenleniyor —{" "}
            <Link href="/admin/experience" className="text-accent hover:underline">
              vazgeç
            </Link>
          </p>
        ) : null}
      </div>

      <ul className="mt-8 max-w-3xl space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-4 rounded-lg border border-border-token bg-surface-2 px-5 py-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium text-text-primary">
                {item.roleTr} · {item.company}
              </p>
              <p className="font-mono text-xs text-text-secondary">
                {new Intl.DateTimeFormat("tr-TR", {
                  month: "short",
                  year: "numeric",
                }).format(item.startDate)}{" "}
                —{" "}
                {item.endDate
                  ? new Intl.DateTimeFormat("tr-TR", {
                      month: "short",
                      year: "numeric",
                    }).format(item.endDate)
                  : "Devam ediyor"}
              </p>
            </div>
            <Link
              href={`/admin/experience?edit=${item.id}`}
              aria-label={`${item.company} düzenle`}
              className="flex size-9 items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-surface-3 hover:text-text-primary"
            >
              <Pencil className="size-4" strokeWidth={1.75} />
            </Link>
            <DeleteButton
              action={deleteExperience.bind(null, item.id)}
              confirmText={`"${item.company}" kaydı silinsin mi?`}
              label={`${item.company} sil`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
