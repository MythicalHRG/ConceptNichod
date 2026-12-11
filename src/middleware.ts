import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyEdgeSessionCookie } from "@/lib/edge-session";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname.toLowerCase();
  const isProtected = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const sessionCookie = request.cookies.get("user_session")?.value;
  const verifiedSessionUuid = await verifyEdgeSessionCookie(sessionCookie);

  if (!verifiedSessionUuid && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.search = '?login=true';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
