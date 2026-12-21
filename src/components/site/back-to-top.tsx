"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";

// Bir ekran boyu aşağı inildikten sonra görünür
const SHOW_AFTER = 0.8;

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const t = useTranslations("nav");

  useEffect(() => {
    const onScroll = () =>
      setVisible(window.scrollY > window.innerHeight * SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t("backToTop")}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed right-5 bottom-5 z-40 flex size-11 cursor-pointer items-center justify-center rounded-md border border-border-token bg-surface-2 text-text-secondary shadow-sm transition-all duration-200 hover:bg-surface-3 hover:text-text-primary motion-reduce:transition-none md:right-8 md:bottom-8 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <ArrowUp className="size-5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
