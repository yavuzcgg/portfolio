"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Locale } from "@/i18n/routing";
import { tx } from "@/content/diagrams";
import {
  BASE_CAMERA,
  DRAW_ORDER,
  NODES,
  PLANES,
  SEGMENTS,
  TRACES,
  VIA_SEGMENTS,
  VIEW,
  computeLayout,
  nodeLabel,
  segmentsOfNode,
  traceLegs,
  type Layout,
} from "./scene";

// Hero sistem şeması. İlk çizim SSR'da hazır gelir (JS'siz ve hareketi
// azaltılmış kullanıcıda bu statik hali kalır). İstemcide iki şey eklenir:
//  - imleçle kamera birkaç derece döner (gerçek perspektif parallax)
//  - katmanlar arasında sırayla istek izleri ilerler
// Güncellemeler React state'i değil, ref üzerinden doğrudan attribute yazar.

const DASH = 0.2; // globals.css .sysmap-signal dash uzunluğu ile aynı
const SEGMENTS_PER_SECOND = 1.25;
const PAUSE_BETWEEN_TRACES = 0.9;
const HEAT_DECAY = 0.5;
const CAMERA_EASE = 0.22;
const YAW_RANGE = 0.1;
const PITCH_RANGE = 0.045;
/** 120/144/360 Hz ekranlarda da saniyede ~60 güncellemeden fazlası yapılmaz */
const MIN_FRAME_MS = 15;

function byIndex<T extends Element>(root: Element, attr: string): T[] {
  const list: T[] = [];
  root.querySelectorAll<T>(`[${attr}]`).forEach((el) => {
    list[Number(el.getAttribute(attr))] = el;
  });
  return list;
}

export function SystemMap({
  locale,
  label,
  traceLabel,
}: {
  locale: Locale;
  /** Ekran okuyucu için şemanın sözlü özeti */
  label: string;
  traceLabel: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const readoutRef = useRef<HTMLParagraphElement>(null);
  const layout = useMemo(() => computeLayout(BASE_CAMERA, locale), [locale]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !readoutRef.current) return;
    const readout: HTMLParagraphElement = readoutRef.current;

    const planeEls = byIndex<SVGPolygonElement>(svg, "data-plane");
    const titleEls = byIndex<SVGTextElement>(svg, "data-title");
    const tileEls = byIndex<SVGPolygonElement>(svg, "data-tile");
    const heatEls = byIndex<SVGPolygonElement>(svg, "data-heat");
    const labelEls = byIndex<SVGTextElement>(svg, "data-label");
    const edgeEls = byIndex<SVGPathElement>(svg, "data-edge");
    const signalEls = byIndex<SVGPathElement>(svg, "data-signal");
    const viaEls = byIndex<SVGEllipseElement>(svg, "data-via");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    const camera = { ...BASE_CAMERA };
    const target = { ...BASE_CAMERA };
    const heat = new Float32Array(NODES.length);
    const legsByTrace = TRACES.map(traceLegs);

    let frameId = 0;
    let running = false;
    let inView = false;
    let last = 0;
    let traceIndex = -1;
    let legIndex = 0;
    let progress = 0;
    let wait = 0.6;

    function apply(next: Layout) {
      const rotate = (x: number, y: number) =>
        `rotate(${next.slope} ${x} ${y})`;
      next.planes.forEach((plane, i) => {
        planeEls[i].setAttribute("points", plane.quad);
        titleEls[i].setAttribute("x", String(plane.title.x));
        titleEls[i].setAttribute("y", String(plane.title.y));
        titleEls[i].setAttribute("transform", rotate(plane.title.x, plane.title.y));
      });
      next.nodes.forEach((node, i) => {
        tileEls[i].setAttribute("points", node.quad);
        heatEls[i].setAttribute("points", node.quad);
        labelEls[i].setAttribute("x", String(node.label.x));
        labelEls[i].setAttribute("y", String(node.label.y));
        labelEls[i].setAttribute("transform", rotate(node.label.x, node.label.y));
      });
      next.segments.forEach((d, i) => {
        edgeEls[i].setAttribute("d", d);
        signalEls[i].setAttribute("d", d);
      });
      next.vias.forEach((via, i) => {
        viaEls[i].setAttribute("cx", String(via.x));
        viaEls[i].setAttribute("cy", String(via.y));
      });
    }

    function hideLeg(legs: ReturnType<typeof traceLegs>, index: number) {
      legs[index]?.segments.forEach((s) => {
        signalEls[s].style.opacity = "0";
      });
    }

    function startTrace() {
      traceIndex = (traceIndex + 1) % TRACES.length;
      legIndex = 0;
      progress = 0;
      const trace = TRACES[traceIndex];
      const first = NODES.find((node) => node.id === trace[0]);
      if (first) heat[first.index] = 1;
      readout.textContent = `${traceLabel} ${String(traceIndex + 1).padStart(2, "0")} — ${trace
        .map((id) => nodeLabel(id, locale))
        .join(" → ")}`;
    }

    function stepTrace(dt: number) {
      if (wait > 0) {
        wait -= dt;
        if (wait <= 0) startTrace();
        return;
      }
      const legs = legsByTrace[traceIndex];
      const leg = legs[legIndex];
      progress += dt * SEGMENTS_PER_SECOND;

      leg.segments.forEach((s, order) => {
        const local = progress - order;
        const el = signalEls[s];
        if (local > 0 && local < 1 + DASH) {
          el.style.opacity = "1";
          // dash [local - DASH, local] aralığında; ters yönde uçtan başa
          el.style.strokeDashoffset = String(
            leg.reverse ? local - 1 : DASH - local,
          );
        } else {
          el.style.opacity = "0";
        }
      });

      if (progress >= leg.segments.length) {
        heat[leg.arrives] = 1;
        hideLeg(legs, legIndex);
        legIndex += 1;
        progress = 0;
        if (legIndex >= legs.length) wait = PAUSE_BETWEEN_TRACES;
      }
    }

    function stepHeat(dt: number) {
      const decay = Math.exp(-dt / HEAT_DECAY);
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] === 0) continue;
        heat[i] = heat[i] < 0.02 ? 0 : heat[i] * decay;
        heatEls[i].style.opacity = heat[i].toFixed(2);
      }
    }

    function frame(now: number) {
      frameId = requestAnimationFrame(frame);
      if (now - last < MIN_FRAME_MS) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const dYaw = target.yaw - camera.yaw;
      const dPitch = target.pitch - camera.pitch;
      if (Math.abs(dYaw) > 0.0004 || Math.abs(dPitch) > 0.0004) {
        const k = 1 - Math.exp(-dt / CAMERA_EASE);
        camera.yaw += dYaw * k;
        camera.pitch += dPitch * k;
        apply(computeLayout(camera, locale));
      }

      stepTrace(dt);
      stepHeat(dt);
    }

    function start() {
      if (running || reducedMotion.matches || !inView || document.hidden) return;
      running = true;
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frameId);
    }

    function onPointerMove(event: PointerEvent) {
      if (!finePointer.matches) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      target.yaw = BASE_CAMERA.yaw + nx * YAW_RANGE;
      target.pitch = BASE_CAMERA.pitch + ny * PITCH_RANGE;
    }

    function onPointerLeave() {
      target.yaw = BASE_CAMERA.yaw;
      target.pitch = BASE_CAMERA.pitch;
    }

    // Düğümün üstüne gelince bağlı olduğu teller belirginleşir
    function setHot(event: PointerEvent, hot: boolean) {
      const node = (event.target as Element).closest("[data-node]");
      if (!node) return;
      segmentsOfNode(Number(node.getAttribute("data-node"))).forEach((s) => {
        edgeEls[s].toggleAttribute("data-hot", hot);
      });
    }
    const onNodeOver = (event: PointerEvent) => setHot(event, true);
    const onNodeOut = (event: PointerEvent) => setHot(event, false);

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        stop();
        signalEls.forEach((el) => (el.style.opacity = "0"));
        heatEls.forEach((el) => (el.style.opacity = "0"));
        readout.textContent = "";
        apply(computeLayout(BASE_CAMERA, locale));
      } else {
        start();
      }
    }

    // Görünür değilken rAF çalışmaz (mobilde gizliyken hiç başlamaz)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    observer.observe(svg);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    svg.addEventListener("pointerover", onNodeOver);
    svg.addEventListener("pointerout", onNodeOut);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      svg.removeEventListener("pointerover", onNodeOver);
      svg.removeEventListener("pointerout", onNodeOut);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [locale, traceLabel]);

  const rotate = (x: number, y: number) => `rotate(${layout.slope} ${x} ${y})`;

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="sysmap"
        role="img"
        aria-label={label}
      >
        {DRAW_ORDER.map((p) => {
          const plane = layout.planes[p];
          return (
            <g key={p}>
              <polygon
                data-plane={p}
                className="sysmap-plane"
                points={plane.quad}
              />
              <text
                data-title={p}
                className="sysmap-title"
                x={plane.title.x}
                y={plane.title.y}
                transform={rotate(plane.title.x, plane.title.y)}
              >
                {`${String(p + 1).padStart(2, "0")}  ${tx(PLANES[p].title, locale)}`}
              </text>

              {VIA_SEGMENTS.map((segment, v) =>
                segment.gap + 1 === p ? (
                  <ellipse
                    key={v}
                    data-via={v}
                    className="sysmap-via"
                    cx={layout.vias[v].x}
                    cy={layout.vias[v].y}
                    rx="3.5"
                    ry="1.75"
                  />
                ) : null,
              )}

              {NODES.filter((node) => node.plane === p).map((node) => {
                const projected = layout.nodes[node.index];
                return (
                  <g key={node.id} data-node={node.index} className="sysmap-node">
                    <polygon
                      data-tile={node.index}
                      className="sysmap-tile"
                      points={projected.quad}
                    />
                    <polygon
                      data-heat={node.index}
                      className="sysmap-heat"
                      points={projected.quad}
                    />
                    <text
                      data-label={node.index}
                      className="sysmap-label"
                      x={projected.label.x}
                      y={projected.label.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={rotate(projected.label.x, projected.label.y)}
                    >
                      {tx(node.label, locale)}
                    </text>
                  </g>
                );
              })}

              {/* Bu katmanla üstündeki arasındaki bağlantılar: bir sonraki
                  (üst) katman bunların üstüne çizilir. */}
              {SEGMENTS.filter((segment) => segment.gap === p - 1).map(
                (segment) => (
                  <g key={segment.index}>
                    <path
                      data-edge={segment.index}
                      className="sysmap-edge"
                      d={layout.segments[segment.index]}
                    />
                    <path
                      data-signal={segment.index}
                      className="sysmap-signal"
                      d={layout.segments[segment.index]}
                      pathLength={1}
                    />
                  </g>
                ),
              )}
            </g>
          );
        })}
      </svg>
      {/* Oynayan izin metni — dekoratif, şemanın anlamı aria-label'da */}
      <p
        ref={readoutRef}
        aria-hidden="true"
        className="label mt-4 h-4 truncate text-text-secondary"
      />
    </div>
  );
}
