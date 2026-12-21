"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { settingsSchema } from "@/lib/validations";
import { revalidatePublic } from "@/lib/revalidate";
import type { FormState } from "./projects";

export async function saveSettings(
  _prev: FormState & { saved?: boolean },
  formData: FormData,
): Promise<FormState & { saved?: boolean }> {
  if (!(await verifySession())) return { error: "Oturum geçersiz" };

  const parsed = settingsSchema.safeParse({
    heroTitleTr: formData.get("heroTitleTr"),
    heroTitleEn: formData.get("heroTitleEn"),
    heroSubtitleTr: formData.get("heroSubtitleTr"),
    heroSubtitleEn: formData.get("heroSubtitleEn"),
    taglineTr: formData.get("taglineTr") ?? "",
    taglineEn: formData.get("taglineEn") ?? "",
    aboutTr: formData.get("aboutTr"),
    aboutEn: formData.get("aboutEn"),
    metaDescTr: formData.get("metaDescTr") ?? "",
    metaDescEn: formData.get("metaDescEn") ?? "",
    statsYears: Number(formData.get("statsYears") ?? 0),
    statsProjects: Number(formData.get("statsProjects") ?? 0),
    statsUsers: Number(formData.get("statsUsers") ?? 0),
    email: formData.get("email") ?? "",
    githubUrl: formData.get("githubUrl") ?? "",
    linkedinUrl: formData.get("linkedinUrl") ?? "",
    cvUrl: formData.get("cvUrl") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  }

  await prisma.siteSettings.update({ where: { id: 1 }, data: parsed.data });
  revalidatePublic();
  revalidatePath("/admin/settings");
  return { saved: true };
}
