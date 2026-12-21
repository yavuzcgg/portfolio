"use client";

import { useRef } from "react";
import { motion, useInView, useScroll } from "motion/react";
import { MapPin } from "lucide-react";

export type ExperienceItem = {
  id: string;
  company: string;
  role: string;
  description: string;
  location: string | null;
  period: string;
  duration: string;
};

/**
 * Zaman çizgisi: tarihler sol kenar kolonunda, içerik sağda.
 * Ray, bölüm kaydırıldıkça dolar; ekranın ortasındaki kayıt vurgulanır.
 */
export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 65%", "end 55%"],
  });

  return (
    <ol ref={ref} className="relative">
      <motion.span
        aria-hidden="true"
        style={{ scaleY: scrollYProgress }}
        className="absolute bottom-0 left-0 top-0 w-px origin-top bg-signal lg:left-[calc(25%+0.5rem)]"
      />
      {items.map((item) => (
        <TimelineItem key={item.id} item={item} />
      ))}
    </ol>
  );
}

function TimelineItem({ item }: { item: ExperienceItem }) {
  const ref = useRef<HTMLLIElement>(null);
  // Viewport'un orta bandına giren kayıt aktif
  const active = useInView(ref, { margin: "-40% 0px -40% 0px" });

  return (
    <li
      ref={ref}
      data-active={active ? "" : undefined}
      className="timeline-item grid gap-x-8 last:*:pb-0 lg:grid-cols-12"
    >
      <div className="hidden lg:col-span-3 lg:block lg:pb-12 lg:pt-0.5">
        <p className="font-mono text-[13px] text-text-body">{item.period}</p>
        <p className="mt-1 font-mono text-xs text-text-secondary">
          {item.duration}
        </p>
      </div>
      <div className="relative border-l border-border-token pb-12 pl-6 lg:col-span-9 lg:pl-8">
        <span
          aria-hidden="true"
          className="timeline-dot absolute left-[-4.5px] top-2 size-2 rounded-full border border-border-strong bg-bg"
        />
        <p className="mb-2 font-mono text-[13px] text-text-secondary lg:hidden">
          {item.period} · {item.duration}
        </p>
        <h3 className="font-heading text-xl font-medium tracking-tight text-text-primary">
          {item.role}
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-text-secondary">
          <span>{item.company}</span>
          {item.location ? (
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              {item.location}
            </span>
          ) : null}
        </p>
        <p className="mt-4 max-w-2xl leading-relaxed text-text-body">
          {item.description}
        </p>
      </div>
    </li>
  );
}
