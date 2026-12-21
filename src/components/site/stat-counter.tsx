"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

function format(value: number, suffix: string) {
  if (value >= 1000) {
    return `${Math.round(value / 1000)}K${suffix}`;
  }
  return `${value}${suffix}`;
}

export function StatCounter({
  value,
  suffix = "+",
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();
  // SSR/ilk boyamada gerçek değer yazılır (SEO ve erişilebilirlik araçları 0 okumasın);
  // animasyon yalnızca görünüme girince 0'dan sayarak üzerine yazar.
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduced) return;
    const duration = 1200;
    const start = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      // ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, reduced]);

  return (
    <div ref={ref} className="flex flex-col-reverse gap-1.5">
      <dt className="text-[13px] leading-snug text-text-secondary">{label}</dt>
      <dd className="tabular-nums font-heading text-3xl font-medium tracking-tight text-text-primary md:text-4xl">
        {format(reduced ? value : display, suffix)}
      </dd>
    </div>
  );
}
