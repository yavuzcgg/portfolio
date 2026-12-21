// Admin formlarının ortak küçük yapı taşları (server-safe).

export function AdminField({
  id,
  label,
  required,
  children,
  hint,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-text-primary"
      >
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-text-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-md border border-border-strong bg-surface-2 px-3.5 text-sm text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export const textareaClass =
  "w-full rounded-md border border-border-strong bg-surface-2 p-3.5 text-sm text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export const selectClass =
  "h-11 w-full cursor-pointer rounded-md border border-border-strong bg-surface-2 px-3 text-sm text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Proje kategorilerinin admin'de görünen adları (sitedeki etiketlerle aynı) */
export const CATEGORY_LABELS: Record<string, string> = {
  WEB: "Web",
  MOBILE: "Mobil",
  DESKTOP: "Masaüstü",
  SERVICE: "Servis",
  API: "API",
  ACADEMIC: "Akademik",
};

/** Yetenek kategorilerinin admin'de görünen adları (messages/tr.json ile aynı) */
export const SKILL_CATEGORY_LABELS: Record<string, string> = {
  BACKEND: "Backend Mühendisliği",
  FRONTEND: "Frontend",
  MOBILE: "Mobil",
  DESKTOP: "Masaüstü",
  DATABASE: "Veri Katmanı",
  INTEGRATION: "Sistemler ve Entegrasyon",
  DATA_AI: "Doküman YZ ve Bilgisayarlı Görü",
  DEVOPS: "DevOps ve Dağıtım",
  SECURITY: "Güvenlik",
};

/** Uzun formlarda Kaydet düğmesi ekranın altında sabit durur */
export const formActionsBar =
  "sticky bottom-0 z-10 -mx-1 flex items-center gap-3 border-t border-border-token bg-surface-1 px-1 py-4";

export const primaryButtonClass =
  "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-btn-primary-bg px-8 font-medium text-btn-primary-fg transition-transform duration-150 hover:opacity-90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Seed'in her deploy'da yeniden yazdığı alanlar için uyarı.
 * prisma/seed.ts proje metinlerini, deneyimleri ve site metinlerini upsert ile
 * günceller; burada yapılan değişiklik seed'e de işlenmezse bir sonraki
 * deploy'da eski haline döner.
 */
export function SeedNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-accent/40 bg-accent/5 p-3 text-sm text-text-body">
      <span className="font-medium text-text-primary">Not: </span>
      {children}
    </p>
  );
}
