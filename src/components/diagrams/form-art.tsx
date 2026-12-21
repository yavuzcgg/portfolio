import type { FlowArt } from "@/content/diagrams";

// FormReader figürünün panel çizimleri: aynı form, işlem hattının her
// aşamasında bir adım daha işlenmiş halde. Dekoratif — anlam düğüm
// etiketinde; çizimler aria-hidden.
// Renkler: iskelet currentColor, el yazısı text-primary,
// işaretleme accent, tanınan metin signal.

const HANDWRITING = [
  "q2-4 4 0t4 0 4 0 4 0",
  "q1.5-3 3 0t3 0 3 0q2 3 4-1",
  "q2.5-4 5 0t5 0 5 0",
  "q1-3 2.5 0t3 0 3 0 3 0 3 0",
];

const FIELD_ROWS = [15, 26, 37, 48];

function FormPage({ regions = false }: { regions?: boolean }) {
  return (
    <g>
      <rect
        width="44"
        height="62"
        rx="1.5"
        fill="var(--surface-2)"
        stroke="currentColor"
      />
      <path d="M5 7.5h16" stroke="currentColor" strokeWidth="2" />
      <rect
        x="32"
        y="4"
        width="7"
        height="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
      />
      {FIELD_ROWS.map((y, i) => (
        <g key={y}>
          <path d={`M5 ${y + 4}h8`} stroke="currentColor" />
          <rect
            x="16"
            y={y}
            width="23"
            height="8"
            rx="0.5"
            fill={
              regions
                ? "color-mix(in srgb, var(--accent) 14%, transparent)"
                : "none"
            }
            stroke={regions ? "var(--accent)" : "currentColor"}
            strokeWidth={regions ? 1 : 0.75}
          />
          <path
            d={`M18.5 ${y + 5}${HANDWRITING[i]}`}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
}

/** Tanınmış metin: karakter karakter hizalı kısa bloklar */
function Glyphs({
  x,
  y,
  count,
  color = "var(--signal)",
}: {
  x: number;
  y: number;
  count: number;
  color?: string;
}) {
  return (
    <g fill={color}>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={x + i * 4} y={y} width="3" height="4" rx="0.5" />
      ))}
    </g>
  );
}

function Scan() {
  return (
    <>
      <g transform="translate(28 9) rotate(-6 22 31)">
        <FormPage />
      </g>
      <rect
        className="fr-scan"
        x="18"
        y="5"
        width="64"
        height="1.25"
        fill="var(--signal)"
        style={{ "--scan-travel": "70px" } as React.CSSProperties}
      />
    </>
  );
}

function Normalize() {
  return (
    <>
      <rect
        x="28"
        y="9"
        width="44"
        height="62"
        rx="1.5"
        transform="rotate(-6 50 40)"
        fill="none"
        stroke="currentColor"
        strokeDasharray="2 2"
        opacity="0.6"
      />
      <g transform="translate(28 9)">
        <FormPage />
      </g>
      {/* Köşe hizalama işaretleri */}
      <path
        d="M24 13v-8h8M68 5h8v8M76 67v8h-8M32 75h-8v-8"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.25"
      />
    </>
  );
}

function Regions() {
  return (
    <g transform="translate(28 9)">
      <FormPage regions />
    </g>
  );
}

function Recognize() {
  const rows = [
    { y: 12, tag: "OCR", hand: HANDWRITING[0], glyphs: 6 },
    { y: 46, tag: "VLM", hand: HANDWRITING[3], glyphs: 8 },
  ];
  return (
    <>
      {rows.map((row) => (
        <g key={row.tag}>
          <text
            x="8"
            y={row.y - 3}
            fill="currentColor"
            fontSize="6.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.5"
          >
            {row.tag}
          </text>
          <rect
            x="8"
            y={row.y}
            width="30"
            height="12"
            rx="0.75"
            fill="color-mix(in srgb, var(--accent) 14%, transparent)"
            stroke="var(--accent)"
          />
          <path
            d={`M12 ${row.y + 7.5}${row.hand}`}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path
            d={`M42 ${row.y + 6}h9m-3-3 3 3-3 3`}
            fill="none"
            stroke="currentColor"
          />
          <rect
            x="56"
            y={row.y}
            width="38"
            height="12"
            rx="0.75"
            fill="var(--surface-2)"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <Glyphs x={59} y={row.y + 4} count={row.glyphs} />
        </g>
      ))}
    </>
  );
}

function Validate() {
  const rows = [
    { y: 12, ok: true, glyphs: 7 },
    { y: 32, ok: false, glyphs: 5 },
    { y: 52, ok: true, glyphs: 8 },
  ];
  return (
    <>
      {rows.map((row) => (
        <g key={row.y}>
          <rect
            x="8"
            y={row.y}
            width="62"
            height="14"
            rx="0.75"
            fill={
              row.ok
                ? "var(--surface-2)"
                : "color-mix(in srgb, var(--accent) 14%, transparent)"
            }
            stroke={row.ok ? "currentColor" : "var(--accent)"}
            strokeWidth={row.ok ? 0.75 : 1}
          />
          <Glyphs
            x={12}
            y={row.y + 5}
            count={row.glyphs}
            color={row.ok ? "var(--signal)" : "var(--accent)"}
          />
          {row.ok ? (
            <path
              d={`M78 ${row.y + 7.5}l3.5 3.5 7-8`}
              fill="none"
              stroke="var(--text-primary)"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            /* İnsan kontrolüne düşen satır */
            <g fill="none" stroke="var(--accent)" strokeWidth="1.25">
              <circle cx="83" cy={row.y + 4} r="2.75" />
              <path d={`M77 ${row.y + 14}a6 6 0 0 1 12 0`} strokeLinecap="round" />
            </g>
          )}
        </g>
      ))}
    </>
  );
}

function Structured() {
  return (
    <>
      <rect
        x="10"
        y="12"
        width="80"
        height="56"
        rx="1.5"
        fill="var(--surface-2)"
        stroke="currentColor"
      />
      <path
        d="M10 26h80M10 40h80M10 54h80M40 12v56"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
      />
      <path
        d="M15 19h14M45 19h18"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="2"
      />
      {[31, 45, 59].map((y, i) => (
        <g key={y}>
          <path d={`M15 ${y + 2}h${[16, 12, 18][i]}`} stroke="currentColor" strokeWidth="2" />
          <Glyphs x={45} y={y} count={[7, 5, 8][i]} />
        </g>
      ))}
    </>
  );
}

const ART: Record<FlowArt, () => React.ReactNode> = {
  scan: Scan,
  normalize: Normalize,
  regions: Regions,
  recognize: Recognize,
  validate: Validate,
  structured: Structured,
};

export function FormArt({
  name,
  className,
}: {
  name: FlowArt;
  className?: string;
}) {
  const Art = ART[name];
  return (
    <svg
      viewBox="0 0 100 80"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <Art />
    </svg>
  );
}
