"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { projectSchema } from "@/lib/validations";
import { revalidatePublic } from "@/lib/revalidate";

export type FormState = { error?: string };

function parseProjectForm(formData: FormData) {
  return projectSchema.safeParse({
    slug: formData.get("slug"),
    titleTr: formData.get("titleTr"),
    titleEn: formData.get("titleEn"),
    summaryTr: formData.get("summaryTr"),
    summaryEn: formData.get("summaryEn"),
    descriptionTr: formData.get("descriptionTr"),
    descriptionEn: formData.get("descriptionEn"),
    highlightTr: formData.get("highlightTr") ?? "",
    highlightEn: formData.get("highlightEn") ?? "",
    coverImageUrl: formData.get("coverImageUrl") ?? "",
    techStack: String(formData.get("techStack") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    category: formData.get("category"),
    kind: formData.get("kind") ?? "WORK",
    status: formData.get("status") ?? "SHIPPED",
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    githubUrl: formData.get("githubUrl") ?? "",
    liveUrl: formData.get("liveUrl") ?? "",
  });
}

export async function createProject(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await verifySession())) return { error: "Oturum geçersiz" };

  const parsed = parseProjectForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  }

  const exists = await prisma.project.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (exists) return { error: "Bu slug zaten kullanılıyor" };

  await prisma.project.create({ data: parsed.data });
  revalidatePublic(parsed.data.slug);
  revalidatePath("/admin/projects");
  redirect("/admin/projects?saved=1");
}

export async function updateProject(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await verifySession())) return { error: "Oturum geçersiz" };

  const parsed = parseProjectForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  }

  const current = await prisma.project.findUnique({ where: { id } });
  if (!current) return { error: "Proje bulunamadı" };

  const slugTaken = await prisma.project.findFirst({
    where: { slug: parsed.data.slug, NOT: { id } },
  });
  if (slugTaken) return { error: "Bu slug zaten kullanılıyor" };

  await prisma.project.update({ where: { id }, data: parsed.data });
  // Slug değiştiyse eski detay sayfası da tazelensin
  revalidatePublic(current.slug);
  revalidatePublic(parsed.data.slug);
  revalidatePath("/admin/projects");
  redirect("/admin/projects?saved=1");
}

export async function deleteProject(id: string) {
  if (!(await verifySession())) return;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return;

  await prisma.project.delete({ where: { id } });
  revalidatePublic(project.slug);
  revalidatePath("/admin/projects");
}
