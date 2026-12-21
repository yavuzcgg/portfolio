import { redirect } from "next/navigation";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/sidebar";

// Middleware bypass'ına karşı ikinci kilit — asıl sınır action'lardaki verifySession()
export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();
  if (!session) redirect("/admin/login");

  const unreadCount = await prisma.contactMessage.count({
    where: { read: false, spam: false },
  });

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <a href="#admin-main" className="skip-link">
        İçeriğe atla
      </a>
      <AdminSidebar unreadCount={unreadCount} />
      <main id="admin-main" className="min-w-0 flex-1 px-6 py-8 lg:px-10">
        {children}
      </main>
    </div>
  );
}
