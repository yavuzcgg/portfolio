import type { Locale } from "@/i18n/routing";

/**
 * Çift kolonlu i18n modelinden locale'e göre alan seçer.
 * l(project, "title", "en") → project.titleEn
 */
export function l<
  T extends Record<string, unknown>,
  K extends string,
>(entity: T, field: K, locale: Locale): string {
  const suffix = locale === "en" ? "En" : "Tr";
  const value = entity[`${field}${suffix}`];
  return typeof value === "string" ? value : "";
}
