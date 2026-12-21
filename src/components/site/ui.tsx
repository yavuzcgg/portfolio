// Küçük, tekrar eden arayüz parçaları: buton sınıfları, oklu link, teknoloji etiketi.
// <a>, next-intl <Link> ve <button> aynı görünümü paylaştığı için buton bir
// komponent değil, sınıf tarifi.

const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-medium transition-[background-color,border-color,opacity,transform] duration-200 active:translate-y-px";

export const button = {
  primary: `${buttonBase} bg-btn-primary-bg text-btn-primary-fg hover:opacity-90`,
  secondary: `${buttonBase} border border-border-strong text-text-primary hover:border-text-secondary`,
};

/** Sonunda <Arrow /> taşıyan metin linki; üst öğeye `group` gerekir (sınıfta var). */
export const arrowLink =
  "group inline-flex min-h-6 items-center gap-1.5 text-text-secondary transition-colors duration-200 hover:text-text-primary";

export function Arrow({ direction = "right" }: { direction?: "right" | "left" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block transition-transform duration-200 ease-out-expo ${
        direction === "right"
          ? "group-hover:translate-x-0.5"
          : "group-hover:-translate-x-0.5"
      }`}
    >
      {direction === "right" ? "→" : "←"}
    </span>
  );
}

/** Teknoloji listesi — ikincil bilgi; küçük, köşeli mono etiketler */
export function TechList({
  items,
  label,
  className = "",
}: {
  items: string[];
  /** Ekran okuyucu için liste adı */
  label?: string;
  className?: string;
}) {
  return (
    <ul
      aria-label={label}
      className={`flex flex-wrap gap-1.5 font-mono text-xs text-text-secondary ${className}`}
    >
      {items.map((item) => (
        <li
          key={item}
          className="rounded-sm border border-border-token px-1.5 py-0.5"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
