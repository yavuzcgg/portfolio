import { pad2 } from "./ui";

/**
 * Bölüm başlığı. Geniş ekranda etiket sol kenar kolonunda (3/12),
 * başlık içerik kolonunda (9/12) durur; içerik de aynı ızgaraya oturur.
 */
export function SectionHeader({
  label,
  title,
  subtitle,
  index,
  id,
  as: Heading = "h2",
}: {
  label: string;
  title: string;
  subtitle?: string;
  index?: number;
  /** Başlığın id'si — bölümün aria-labelledby hedefi */
  id?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="grid gap-x-8 gap-y-4 lg:grid-cols-12">
      <p className="label text-accent lg:col-span-3 lg:pt-3.5">
        {index != null ? (
          <span className="text-text-secondary">{pad2(index)} / </span>
        ) : null}
        {label}
      </p>
      <div className="lg:col-span-9">
        <Heading
          id={id}
          className="font-heading text-3xl font-medium tracking-[-0.02em] text-text-primary md:text-[2.5rem] md:leading-[1.1]"
        >
          {title}
        </Heading>
        {subtitle ? (
          <p className="mt-3 max-w-xl text-text-secondary">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
