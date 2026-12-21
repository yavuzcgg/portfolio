import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/admin/project-form";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Projeyi Düzenle
      </h1>
      <div className="mt-6">
        <ProjectForm project={project} />
      </div>
    </div>
  );
}
