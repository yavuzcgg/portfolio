import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Admin | Yavuz Çelik",
  robots: { index: false, follow: false },
};

// Admin sabit koyu tema — public'teki #000 şartı burada geçerli değil,
// ama aynı token seti (.dark) kullanılır.
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="dark">
      <body className={`${fontVariables} bg-surface-1 antialiased`}>
        {children}
      </body>
    </html>
  );
}
