import { NextResponse, type NextRequest } from "next/server";

/**
 * Expose the requested pathname to server layouts so unauthenticated
 * redirects can preserve the exact destination (`/login?next=/app/graph`)
 * instead of collapsing every deep link to `/app`.
 */
export function middleware(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-contextos-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*", "/onboarding"],
};
