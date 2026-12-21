import Link from "next/link";
import { Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteSkill } from "@/actions/skills";
import { DeleteButton } from "@/components/admin/delete-button";
import { SkillForm } from "@/components/admin/skill-form";
import { SKILL_CATEGORY_LABELS } from "@/components/admin/form-controls";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const [skills, { edit }] = await Promise.all([
    prisma.skill.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    }),
    searchParams,
  ]);

  const editing = edit ? skills.find((s) => s.id === edit) : undefined;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Yetenekler
      </h1>

      <div className="mt-6">
        <SkillForm key={editing?.id ?? "new"} skill={editing} />
        {editing ? (
          <p className="mt-2 text-xs text-text-secondary">
            &quot;{editing.name}&quot; düzenleniyor —{" "}
            <Link href="/admin/skills" className="text-accent hover:underline">
              vazgeç
            </Link>
          </p>
        ) : null}
      </div>

      <div className="relative mt-6 overflow-x-auto rounded-lg border border-border-token bg-surface-2">
        <table className="w-full text-left text-sm md:min-w-[520px]">
          <thead>
            <tr className="border-b border-border-token text-text-secondary">
              <th className="px-5 py-3 font-medium">Yetenek</th>
              <th className="hidden px-5 py-3 font-medium md:table-cell">Kategori</th>
              <th className="px-5 py-3 font-medium">Seviye</th>
              <th className="hidden px-5 py-3 font-medium sm:table-cell">Sıra</th>
              <th className="px-5 py-3 font-medium">
                <span className="sr-only">Aksiyonlar</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-token">
            {skills.map((skill) => (
              <tr key={skill.id} className="text-text-body">
                <td className="px-5 py-3 font-medium text-text-primary">
                  {skill.name}
                </td>
                <td className="hidden px-5 py-3 text-xs md:table-cell">
                  {SKILL_CATEGORY_LABELS[skill.category] ?? skill.category}
                </td>
                <td className="tabular-nums px-5 py-3">{skill.level}/5</td>
                <td className="hidden tabular-nums px-5 py-3 sm:table-cell">{skill.sortOrder}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/skills?edit=${skill.id}`}
                      aria-label={`${skill.name} düzenle`}
                      className="flex size-9 items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-surface-3 hover:text-text-primary"
                    >
                      <Pencil className="size-4" strokeWidth={1.75} />
                    </Link>
                    <DeleteButton
                      action={deleteSkill.bind(null, skill.id)}
                      confirmText={`"${skill.name}" silinsin mi?`}
                      label={`${skill.name} sil`}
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
