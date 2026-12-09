import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PORTAL_SESSION_COOKIE = "iidrc_portal_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    const hasPortalSession =
      request.cookies.get(PORTAL_SESSION_COOKIE)?.value === "1";

    if (!hasPortalSession) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};