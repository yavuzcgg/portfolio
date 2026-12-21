"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
  Wrench,
} from "lucide-react";
import { logout } from "@/actions/auth";
import { BrandMark } from "@/components/site/brand-mark";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projeler", icon: FolderKanban },
  { href: "/admin/skills", label: "Yetenekler", icon: Wrench },
  { href: "/admin/experience", label: "Deneyim", icon: Briefcase },
  { href: "/admin/settings", label: "Site Ayarları", icon: Settings },
  { href: "/admin/messages", label: "Mesajlar", icon: Inbox },
] as const;

export function AdminSidebar({ unreadCount }: { unreadCount: number }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border-token bg-surface-1 lg:min-h-dvh lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center px-6">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 font-heading text-lg font-bold text-text-primary"
        >
          <BrandMark className="size-5" />
          Admin
        </Link>
      </div>

      <nav className="flex flex-row gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:pb-0">
        {NAV.map(({ href, label, icon: Icon, ...rest }) => {
          const exact = "exact" in rest && rest.exact;
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ${
                active
                  ? "bg-surface-3 text-text-primary"
                  : "text-text-secondary hover:bg-surface-2 hover:text-text-primary"
              }`}
            >
              {active && (
                <span
                  className="absolute inset-y-2 left-0 hidden w-0.5 rounded-full bg-grad-via lg:block"
                  aria-hidden="true"
                />
              )}
              <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
              {label}
              {href === "/admin/messages" && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] font-medium text-on-accent">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-border-token p-3 lg:block">
        <a
          href="/tr"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-text-primary"
        >
          <ExternalLink className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
          Siteyi Gör
        </a>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-error"
          >
            <LogOut className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            Çıkış Yap
          </button>
        </form>
      </div>
    </aside>
  );
}
