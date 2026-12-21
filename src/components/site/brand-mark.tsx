// Site işareti: hero'daki katman şemasının (Şekil 1) üç katmana indirgenmiş hali.
// Favicon/apple-icon/OG ile aynı geometri (src/app/icon.svg). Katmanlar arası
// boşluk gerçek kesikle çizilir; stroke yok, böylece her zeminde temiz durur.
// Renkler tema token'larından gelir: --mark-1 (accent), --mark-2, --mark-3.
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="4 3 24 26"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 23 9.25 20.375 16 23.75 22.75 20.375 28 23 16 29Z"
        fill="var(--mark-3)"
      />
      <path
        d="M4 16 9.25 13.375 16 16.75 22.75 13.375 28 16 16 22Z"
        fill="var(--mark-2)"
      />
      <path d="M16 3 28 9 16 15 4 9Z" fill="var(--mark-1)" />
    </svg>
  );
}
