import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { SkillCategory } from "@/generated/prisma/enums";

export const getSkillsByCategory = cache(async () => {
  const skills = await prisma.skill.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });

  const grouped = new Map<SkillCategory, typeof skills>();
  for (const skill of skills) {
    const list = grouped.get(skill.category) ?? [];
    list.push(skill);
    grouped.set(skill.category, list);
  }
  return grouped;
});
