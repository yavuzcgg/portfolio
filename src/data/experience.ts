import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const getExperiences = cache(async () =>
  prisma.experience.findMany({
    orderBy: { sortOrder: "asc" },
  }),
);
