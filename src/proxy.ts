import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { SESSION_COOKIE, verifySessionToken } from "./lib/session";

const intlMiddleware = createIntlMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /admin dalı — locale routing'e girmez, oturum korumalıdır.
  // Not: asıl güvenlik sınırı server action'lardaki verifySession();
  // buradaki kontrol UX içindir (girişsiz kullanıcıyı login'e yönlendirir).
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();

    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifySessionToken(token) : null;
    if (!session) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  // api, statik dosyalar ve Next iç yolları hariç her şey
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
