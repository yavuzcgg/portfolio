import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (!settings) {
    return (
      <p className="text-text-secondary">
        SiteSettings kaydı yok — <code>npm run db:seed</code> çalıştırın.
      </p>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Site Ayarları
      </h1>
      <div className="mt-6">
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}
