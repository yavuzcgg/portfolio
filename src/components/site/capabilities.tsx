import { pad2, TechList } from "./ui";

export type Capability = {
  category: string;
  label: string;
  description: string;
  skills: string[];
};

/**
 * Yetkinlik tablosu: her satır bir mühendislik alanı, ne için kullanıldığı
 * ve altında teknolojileri. Teknoloji adları ikincil — önce alan okunur.
 */
export function Capabilities({ groups }: { groups: Capability[] }) {
  return (
    <dl className="border-t border-border-token">
      {groups.map((group, i) => (
        <div
          key={group.category}
          className="grid gap-x-8 gap-y-3 border-b border-border-token py-6 md:grid-cols-9 md:py-7"
        >
          <dt className="flex items-baseline gap-3 md:col-span-3">
            <span className="label text-text-secondary">{pad2(i + 1)}</span>
            <span className="font-heading text-lg font-medium leading-snug text-text-primary">
              {group.label}
            </span>
          </dt>
          <dd className="md:col-span-6">
            <p className="leading-relaxed text-text-body">{group.description}</p>
            <TechList items={group.skills} label={group.label} className="mt-3" />
          </dd>
        </div>
      ))}
    </dl>
  );
}
