import Link from "next/link";
import { FolderKanban, Globe, Inbox, RefreshCw } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [projectCount, publishedCount, unreadCount, settings, recentMessages] =
    await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { published: true } }),
      prisma.contactMessage.count({ where: { read: false, spam: false } }),
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.contactMessage.findMany({
        where: { spam: false },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const stats = [
    { label: "Toplam Proje", value: projectCount, icon: FolderKanban },
    { label: "Yayında", value: publishedCount, icon: Globe },
    { label: "Okunmamış Mesaj", value: unreadCount, icon: Inbox },
    {
      label: "Son Güncelleme",
      value: settings
        ? new Intl.DateTimeFormat("tr-TR", {
            day: "numeric",
            month: "short",
          }).format(settings.updatedAt)
        : "—",
      icon: RefreshCw,
    },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Dashboard
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-lg border border-border-token bg-surface-2 p-5"
          >
            <Icon className="size-5 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <p className="tabular-nums mt-3 font-heading text-2xl font-bold text-text-primary">
              {value}
            </p>
            <p className="mt-0.5 text-sm text-text-secondary">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-heading text-lg font-bold text-text-primary">
        Son Mesajlar
      </h2>
      <div className="mt-4 overflow-hidden rounded-lg border border-border-token bg-surface-2">
        {recentMessages.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <Inbox className="size-10 text-text-tertiary" strokeWidth={1.5} aria-hidden="true" />
            <p className="text-text-secondary">Henüz mesaj yok</p>
          </div>
        ) : (
          <ul className="divide-y divide-border-token">
            {recentMessages.map((msg) => (
              <li key={msg.id}>
                <Link
                  href="/admin/messages"
                  className="flex items-center gap-4 px-5 py-4 transition-colors duration-150 hover:bg-surface-3"
                >
                  {!msg.read && (
                    <span
                      className="size-2 shrink-0 rounded-full bg-accent"
                      aria-label="Okunmamış"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm ${
                        msg.read
                          ? "text-text-secondary"
                          : "font-semibold text-text-primary"
                      }`}
                    >
                      {msg.name} · {msg.email}
                    </p>
                    <p className="truncate text-sm text-text-secondary">
                      {msg.message}
                    </p>
                  </div>
                  <time className="shrink-0 font-mono text-xs text-text-tertiary">
                    {new Intl.DateTimeFormat("tr-TR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(msg.createdAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
