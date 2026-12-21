import { tx, type FlowLayout, type Text } from "@/content/diagrams";
import type { Locale } from "@/i18n/routing";

// Hero sistem şemasının sahnesi ve projeksiyonu — saf fonksiyonlar,
// sunucuda (ilk çizim) ve istemcide (parallax) aynı kod çalışır.
//
// Sahne: üst üste beş yatay düzlem (katman), üzerlerinde düğümler,
// katmanlar arasında bağlantılar. Dünya koordinatı: x sağa, y yukarı,
// z izleyiciye doğru. Ekrana tek bir perspektif kamera ile düşürülür;
// yaklaşık 60 primitif olduğu için WebGL'e gerek yok, SVG yeterli.

export const VIEW = { width: 620, height: 640 };

const CENTER = { x: 310, y: 330 };
const CAMERA_DISTANCE = 34;
const FOCAL = 1700;

const PLANE_HALF_WIDTH = 5.3;
const PLANE_HALF_DEPTH = 1.55;
const PLANE_GAP = 2.45;
const TILE_HALF_DEPTH = 0.42;
/** Mono 11px etiketin dünya birimindeki karakter genişliği ve iç boşluğu */
const CHAR_WIDTH = 0.132;
const TILE_PADDING = 0.52;

export type Camera = { yaw: number; pitch: number };

export const BASE_CAMERA: Camera = { yaw: 0.22, pitch: 0.46 };

type NodeSpec = { id: string; label: Text; x: number; z: number };
type PlaneSpec = { title: Text; nodes: NodeSpec[] };

// Düğüm konumları bağlantılar kesişmeyecek şekilde seçildi (düzlemsel yerleşim).
export const PLANES: PlaneSpec[] = [
  {
    title: { tr: "İSTEMCİLER", en: "CLIENTS" },
    nodes: [
      { id: "web", label: "web", x: -3, z: 0.1 },
      { id: "mobile", label: { tr: "mobil", en: "mobile" }, x: 0.2, z: -0.25 },
      {
        id: "desktop",
        label: { tr: "masaüstü", en: "desktop" },
        x: 3.3,
        z: 0.2,
      },
    ],
  },
  {
    title: "API",
    nodes: [
      { id: "hub", label: "signalr", x: -3.2, z: -0.15 },
      { id: "api", label: "web api", x: 0.6, z: 0.1 },
    ],
  },
  {
    title: { tr: "SERVİSLER", en: "SERVICES" },
    nodes: [
      {
        id: "core",
        label: { tr: "uygulama çekirdeği", en: "application core" },
        x: -3.15,
        z: -0.1,
      },
      {
        id: "ocr",
        label: { tr: "ocr hattı", en: "ocr pipeline" },
        x: 0.3,
        z: 0.25,
      },
      {
        id: "workers",
        label: { tr: "arka plan servisleri", en: "background workers" },
        x: 3.4,
        z: -0.15,
      },
    ],
  },
  {
    title: { tr: "VERİ", en: "DATA" },
    nodes: [{ id: "sql", label: "sql server", x: -0.9, z: -0.6 }],
  },
  {
    title: { tr: "DIŞ SİSTEMLER", en: "EXTERNAL SYSTEMS" },
    nodes: [
      { id: "logo", label: "logo erp", x: -4.4, z: -0.2 },
      {
        id: "pay",
        label: { tr: "ödeme sağlayıcıları", en: "payment providers" },
        x: -1.75,
        z: 0.15,
      },
      { id: "bayt", label: "bay.t erp", x: 1.2, z: -0.2 },
      {
        id: "market",
        label: { tr: "pazaryerleri", en: "marketplaces" },
        x: 3.9,
        z: 0.15,
      },
    ],
  },
];

/** Bağlantılar: [üst katmandaki düğüm, alt katmandaki düğüm] */
const EDGE_SPECS: [string, string][] = [
  ["web", "hub"],
  ["web", "api"],
  ["mobile", "api"],
  ["desktop", "api"],
  ["hub", "core"],
  ["api", "core"],
  ["api", "ocr"],
  ["core", "sql"],
  ["ocr", "sql"],
  ["core", "logo"],
  ["core", "pay"],
  ["workers", "bayt"],
  ["workers", "market"],
];

/** Sırayla oynatılan istek yolları (düğüm kimlikleri) */
export const TRACES: string[][] = [
  ["web", "api", "core", "sql"],
  ["market", "workers", "bayt"],
  ["mobile", "api", "core", "logo"],
  ["desktop", "api", "ocr", "sql"],
  ["web", "api", "core", "pay"],
  ["core", "hub", "web"],
];

/* ---------- Topoloji (modül yüklenirken bir kez) ---------- */

export type SceneNode = NodeSpec & { index: number; plane: number; y: number };

const planeY = (plane: number) =>
  ((PLANES.length - 1) / 2 - plane) * PLANE_GAP;

export const NODES: SceneNode[] = PLANES.flatMap((plane, p) =>
  plane.nodes.map((node) => ({ ...node, plane: p, y: planeY(p), index: 0 })),
).map((node, index) => ({ ...node, index }));

const nodeById = new Map(NODES.map((node) => [node.id, node]));

/** Bir bağlantının iki komşu katman arasındaki parçası */
export type Segment = {
  index: number;
  edge: number;
  /** Üstündeki katmanın sırası — çizim sırası buna göre */
  gap: number;
  /** Bağlantı boyunca başlangıç ve bitiş oranı (0..1) */
  from: number;
  to: number;
};

export type Edge = { a: SceneNode; b: SceneNode; segments: number[] };

export const SEGMENTS: Segment[] = [];

export const EDGES: Edge[] = EDGE_SPECS.map(([aId, bId], edge) => {
  const a = nodeById.get(aId)!;
  const b = nodeById.get(bId)!;
  const span = b.plane - a.plane;
  const segments: number[] = [];
  for (let k = 0; k < span; k++) {
    const index = SEGMENTS.length;
    SEGMENTS.push({
      index,
      edge,
      gap: a.plane + k,
      from: k / span,
      to: (k + 1) / span,
    });
    segments.push(index);
  }
  return { a, b, segments };
});

/** Bir izin tek adımı: hangi bağlantı, hangi yönde */
export type Leg = { segments: number[]; reverse: boolean; arrives: number };

export function traceLegs(trace: string[]): Leg[] {
  const legs: Leg[] = [];
  for (let i = 0; i < trace.length - 1; i++) {
    const from = trace[i];
    const to = trace[i + 1];
    const forward = EDGES.find((e) => e.a.id === from && e.b.id === to);
    const backward = EDGES.find((e) => e.a.id === to && e.b.id === from);
    const edge = forward ?? backward;
    if (!edge) continue;
    legs.push({
      segments: forward ? edge.segments : [...edge.segments].reverse(),
      reverse: !forward,
      arrives: nodeById.get(to)!.index,
    });
  }
  return legs;
}

export function nodeLabel(id: string, locale: Locale): string {
  const node = nodeById.get(id);
  return node ? tx(node.label, locale) : id;
}

/** Düğüme bağlı tüm parçalar (hover vurgusu için) */
export function segmentsOfNode(nodeIndex: number): number[] {
  return EDGES.filter(
    (edge) => edge.a.index === nodeIndex || edge.b.index === nodeIndex,
  ).flatMap((edge) => edge.segments);
}

/* ---------- Projeksiyon ---------- */

type Point = { x: number; y: number };

export type Layout = {
  planes: { quad: string; title: Point }[];
  nodes: { quad: string; label: Point }[];
  segments: string[];
  vias: Point[];
  /** Düzlemin x ekseninin ekrandaki eğimi (derece) — etiketler buna yatar */
  slope: number;
};

const round = (n: number) => Math.round(n * 100) / 100;

function projector(camera: Camera) {
  const cy = Math.cos(camera.yaw);
  const sy = Math.sin(camera.yaw);
  const cp = Math.cos(camera.pitch);
  const sp = Math.sin(camera.pitch);

  return (x: number, y: number, z: number): Point => {
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const scale = FOCAL / (CAMERA_DISTANCE - z2);
    return { x: round(CENTER.x + x1 * scale), y: round(CENTER.y - y2 * scale) };
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function computeLayout(camera: Camera, locale: Locale): Layout {
  const project = projector(camera);

  const quad = (x: number, y: number, z: number, hw: number, hd: number) =>
    [
      project(x - hw, y, z - hd),
      project(x + hw, y, z - hd),
      project(x + hw, y, z + hd),
      project(x - hw, y, z + hd),
    ]
      .map((p) => `${p.x},${p.y}`)
      .join(" ");

  const planes = PLANES.map((_, p) => {
    const y = planeY(p);
    return {
      quad: quad(0, y, 0, PLANE_HALF_WIDTH, PLANE_HALF_DEPTH),
      title: project(-PLANE_HALF_WIDTH + 0.3, y, PLANE_HALF_DEPTH - 0.32),
    };
  });

  const nodes = NODES.map((node) => {
    const halfWidth =
      (tx(node.label, locale).length * CHAR_WIDTH + TILE_PADDING) / 2;
    return {
      quad: quad(node.x, node.y, node.z, halfWidth, TILE_HALF_DEPTH),
      label: project(node.x, node.y, node.z),
    };
  });

  // Bağlantı üst düğümün merkezinden çıkar (kendi katmanının altında kalır),
  // alt düğümün arka kenarında biter — böylece etiketin üstünden geçmez.
  const pointOn = (edge: Edge, t: number) =>
    project(
      lerp(edge.a.x, edge.b.x, t),
      lerp(edge.a.y, edge.b.y, t),
      lerp(edge.a.z, edge.b.z - TILE_HALF_DEPTH, t),
    );

  const segments = SEGMENTS.map((segment) => {
    const edge = EDGES[segment.edge];
    const start = pointOn(edge, segment.from);
    const end = pointOn(edge, segment.to);
    return `M${start.x} ${start.y}L${end.x} ${end.y}`;
  });

  // Ara katmanı delip geçen bağlantıların geçiş noktaları
  const vias = SEGMENTS.filter((segment) => segment.to < 1).map((segment) =>
    pointOn(EDGES[segment.edge], segment.to),
  );

  const left = project(-1, 0, 0);
  const right = project(1, 0, 0);
  const slope = round(
    (Math.atan2(right.y - left.y, right.x - left.x) * 180) / Math.PI,
  );

  return { planes, nodes, segments, vias, slope };
}

/** Çizim sırası: en alttaki katmandan yukarı; her katmandan sonra üstündeki boşluğun parçaları */
export const DRAW_ORDER = PLANES.map((_, i) => PLANES.length - 1 - i);

export const VIA_SEGMENTS = SEGMENTS.filter((segment) => segment.to < 1);

/** Aynı sahnenin dar ekran hali: katman başına tek satırlık düz akış */
export const HERO_FLOW: FlowLayout = {
  direction: "column",
  stages: PLANES.map((plane, p) => ({
    link: p > 0 ? {} : undefined,
    nodes: [
      {
        label: plane.title,
        sub: {
          tr: plane.nodes.map((node) => tx(node.label, "tr")).join(" · "),
          en: plane.nodes.map((node) => tx(node.label, "en")).join(" · "),
        },
      },
    ],
  })),
};
