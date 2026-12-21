import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const getAllProjects = cache(async () =>
  prisma.project.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  }),
);

export const getProjectBySlug = cache(async (slug: string) =>
  prisma.project.findFirst({
    where: { slug, published: true },
  }),
);

/** Detay sayfası önceki/sonraki gezinmesi için */
export const getAdjacentProjects = cache(async (slug: string) => {
  const all = await getAllProjects();
  const index = all.findIndex((p) => p.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? all[index - 1] : null,
    next: index < all.length - 1 ? all[index + 1] : null,
  };
});
