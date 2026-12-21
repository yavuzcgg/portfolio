"use client";

// Tüm animasyon token'larının tek kaynağı.
// Süreler: mikro 150-300ms, reveal 600ms. Sadece transform/opacity.
//
// Gizli başlangıç durumu globals.css'te html[data-js] altında tanımlı:
// içerik SSR'da görünür gelir, JS yoksa veya hareket azaltılmışsa öyle kalır.
import { useRef } from "react";
import { useInView } from "motion/react";

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

type RevealTag = "div" | "section" | "article" | "li";

/** Scroll'da bir kez görünen blok. `index` aynı gruptaki sırayı (gecikmeyi) verir. */
export function Reveal({
  children,
  className,
  as = "div",
  index = 0,
}: {
  children: React.ReactNode;
  className?: string;
  as?: RevealTag;
  index?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const shown = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const Tag = as as React.ElementType;

  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal=""
      data-revealed={shown ? "" : undefined}
      style={index ? ({ "--reveal-i": index } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}

/**
 * Çocuklarındaki CSS animasyonlarını yalnız görünürken çalıştırır
 * (globals.css: [data-playing] ...). Diyagram sinyalleri bunu kullanır.
 */
export function PlayInView({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  return (
    <div ref={ref} className={className} data-playing={inView ? "" : undefined}>
      {children}
    </div>
  );
}
