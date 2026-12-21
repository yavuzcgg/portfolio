import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { button } from "@/components/site/ui";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-6 md:px-8">
      <p className="label text-accent">HTTP 404</p>
      <p className="mt-4 font-heading text-[clamp(4rem,18vw,9rem)] font-medium leading-none tracking-[-0.04em] text-text-primary">
        404
      </p>
      <h1 className="mt-6 text-lg font-normal text-text-secondary">{t("title")}</h1>
      <div className="mt-8">
        <Link href="/" className={button.primary}>
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
