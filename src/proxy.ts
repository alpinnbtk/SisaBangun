import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname, search } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login";

  // Not logged in → login page, remembering where they wanted to go
  if (!user && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return redirectKeepingCookies(url, response);
  }

  // Already logged in → skip the login page
  if (user && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return redirectKeepingCookies(url, response);
  }

  return response;
}

// A fresh redirect response has no cookies: copy the refreshed session over,
// otherwise the new tokens are lost and the user gets logged out later.
function redirectKeepingCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  // Only admin routes need a session. Public pages stay fast and static.
  matcher: ["/admin/:path*"],
};
