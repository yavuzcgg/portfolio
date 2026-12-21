import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await prisma.project.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });

  // Her adres, diğer dildeki karşılığını da bildirir (hreflang)
  const languages = (path: string) => ({
    languages: Object.fromEntries(
      routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]),
    ),
  });

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    entries.push({
      url: `${SITE_URL}/${locale}`,
      changeFrequency: "monthly",
      priority: 1,
      alternates: languages(""),
    });
    entries.push({
      url: `${SITE_URL}/${locale}/projects`,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: languages("/projects"),
    });
    for (const project of projects) {
      entries.push({
        url: `${SITE_URL}/${locale}/projects/${project.slug}`,
        lastModified: project.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: languages(`/projects/${project.slug}`),
      });
    }
  }

  return entries;
}
