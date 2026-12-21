"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import { skillSchema } from "@/lib/validations";
import { revalidatePublic } from "@/lib/revalidate";
import type { FormState } from "./projects";

function parseSkillForm(formData: FormData) {
  return skillSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    level: Number(formData.get("level") ?? 3),
    sortOrder: Number(formData.get("sortOrder") ?? 0),
  });
}

export async function saveSkill(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await verifySession())) return { error: "Oturum geçersiz" };

  const parsed = parseSkillForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  }

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    const taken = await prisma.skill.findFirst({
      where: {
        name: parsed.data.name,
        category: parsed.data.category,
        NOT: { id },
      },
    });
    if (taken) return { error: "Bu yetenek bu kategoride zaten mevcut" };
    try {
      await prisma.skill.update({ where: { id }, data: parsed.data });
    } catch {
      return { error: "Yetenek bulunamadı" };
    }
  } else {
    await prisma.skill.upsert({
      where: {
        name_category: {
          name: parsed.data.name,
          category: parsed.data.category,
        },
      },
      update: parsed.data,
      create: parsed.data,
    });
  }

  revalidatePublic();
  revalidatePath("/admin/skills");
  return {};
}

export async function deleteSkill(id: string) {
  if (!(await verifySession())) return;
  await prisma.skill.delete({ where: { id } }).catch(() => {});
  revalidatePublic();
  revalidatePath("/admin/skills");
}
