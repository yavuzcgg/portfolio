"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleToggle() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("nav");
  const other = locale === "tr" ? "en" : "tr";

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      aria-label={t("switchLocale")}
      className="flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 font-mono text-xs transition-colors duration-200 hover:bg-surface-3"
    >
      <span
        className={
          locale === "tr" ? "font-medium text-text-primary" : "text-text-secondary"
        }
      >
        TR
      </span>
      <span className="text-text-tertiary" aria-hidden="true">
        /
      </span>
      <span
        className={
          locale === "en" ? "font-medium text-text-primary" : "text-text-secondary"
        }
      >
        EN
      </span>
    </Link>
  );
}
