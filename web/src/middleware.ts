import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isOwnerRoute = pathname.startsWith("/owner");
  const isAdminRoute = pathname.startsWith("/admin");
  const isMekanikRoute = pathname.startsWith("/mekanik");

  if (!isOwnerRoute && !isAdminRoute && !isMekanikRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const user = await verifySessionToken(token);
  if (!user) {
    const res = NextResponse.redirect(new URL("/login", request.url));
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  }

  if (isOwnerRoute && user.role !== "OWNER") {
    return NextResponse.redirect(
      new URL(user.role === "ADMIN" ? "/admin/master" : "/mekanik", request.url)
    );
  }
  if (isAdminRoute && user.role !== "ADMIN" && user.role !== "OWNER") {
    return NextResponse.redirect(new URL("/mekanik", request.url));
  }
  if (isMekanikRoute && user.role !== "MEKANIK" && user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/owner", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/owner/:path*", "/admin/:path*", "/mekanik/:path*"],
};
