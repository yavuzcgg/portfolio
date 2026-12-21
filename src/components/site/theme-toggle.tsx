"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // Sunucuda false, istemcide true — tema yalnız istemcide bilinir
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const t = useTranslations("nav");

  // Mount öncesi 40px placeholder — layout shift 0
  if (!mounted) {
    return <div className="size-10" aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? t("themeToLight") : t("themeToDark")}
      className="flex size-10 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors duration-200 hover:bg-surface-3 hover:text-text-primary"
    >
      {isDark ? (
        <Sun className="size-5" strokeWidth={1.75} />
      ) : (
        <Moon className="size-5" strokeWidth={1.75} />
      )}
    </button>
  );
}
