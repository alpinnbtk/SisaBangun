import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { siteConfig } from "@/lib/site-config";
import type { Database } from "@/types/database";

// Refreshes the auth session on every matched request and returns the
// response that carries any updated cookies, plus the verified user.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(siteConfig.supabaseUrl, siteConfig.supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // 1. update the request, so code later in this request sees fresh tokens
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        // 2. update the response, so the browser stores the fresh tokens
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Keep this call directly after createServerClient (Supabase guidance):
  // getUser() verifies the token with Supabase Auth and triggers the refresh.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user };
}
