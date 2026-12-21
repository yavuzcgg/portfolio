"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { experienceSchema } from "@/lib/validations";
import { revalidatePublic } from "@/lib/revalidate";
import type { FormState } from "./projects";

function parseExperienceForm(formData: FormData) {
  return experienceSchema.safeParse({
    company: formData.get("company"),
    roleTr: formData.get("roleTr"),
    roleEn: formData.get("roleEn"),
    descriptionTr: formData.get("descriptionTr"),
    descriptionEn: formData.get("descriptionEn"),
    location: formData.get("location") ?? "",
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate") ?? "",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
  });
}

export async function saveExperience(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await verifySession())) return { error: "Oturum geçersiz" };

  const parsed = parseExperienceForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  }

  const data = {
    ...parsed.data,
    location: parsed.data.location || null,
    startDate: new Date(parsed.data.startDate),
    endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
  };

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    await prisma.experience.update({ where: { id }, data });
  } else {
    await prisma.experience.create({ data });
  }

  revalidatePublic();
  revalidatePath("/admin/experience");
  return {};
}

export async function deleteExperience(id: string) {
  if (!(await verifySession())) return;
  await prisma.experience.delete({ where: { id } }).catch(() => {});
  revalidatePublic();
  revalidatePath("/admin/experience");
}
