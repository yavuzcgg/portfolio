"use client";

import { useId, useRef, useState } from "react";

const TABS = ["tr", "en"] as const;
type Tab = (typeof TABS)[number];

/**
 * TR/EN sekmeli içerik girişi — tam WAI-ARIA tabs deseni
 * (tab/tabpanel ilişkisi, roving tabindex, ok tuşu navigasyonu).
 * Sekme değişince alanlar UNMOUNT EDİLMEZ (CSS hidden) — form verisi korunur.
 */
export function BilingualTabs({
  tr,
  en,
}: {
  tr: React.ReactNode;
  en: React.ReactNode;
}) {
  const [active, setActive] = useState<Tab>("tr");
  const uid = useId();
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});

  const activate = (tab: Tab) => {
    setActive(tab);
    tabRefs.current[tab]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    activate(active === "tr" ? "en" : "tr");
  };

  return (
    <div className="rounded-lg border border-border-token">
      <div
        className="flex border-b border-border-token"
        role="tablist"
        onKeyDown={onKeyDown}
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            ref={(el) => {
              tabRefs.current[tab] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${tab}`}
            aria-controls={`${uid}-panel-${tab}`}
            aria-selected={active === tab}
            tabIndex={active === tab ? 0 : -1}
            onClick={() => setActive(tab)}
            className={`cursor-pointer px-5 py-2.5 text-sm font-medium transition-colors duration-150 ${
              active === tab
                ? "border-b-2 border-grad-via text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab === "tr" ? "Türkçe" : "English"}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${uid}-panel-tr`}
        aria-labelledby={`${uid}-tab-tr`}
        tabIndex={0}
        className={`space-y-4 p-4 ${active === "tr" ? "" : "hidden"}`}
      >
        {tr}
      </div>
      <div
        role="tabpanel"
        id={`${uid}-panel-en`}
        aria-labelledby={`${uid}-tab-en`}
        tabIndex={0}
        className={`space-y-4 p-4 ${active === "en" ? "" : "hidden"}`}
      >
        {en}
      </div>
    </div>
  );
}
