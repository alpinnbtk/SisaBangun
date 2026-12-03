import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { siteConfig } from "@/lib/site-config";
import type { Database } from "@/types/database";

// Per-request client that reads/writes the auth session in cookies.
// Use this for anything that depends on WHO is logged in.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(siteConfig.supabaseUrl, siteConfig.supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. That's fine: Server Actions can,
          // and session refresh moves to the proxy
        }
      },
    },
  });
}
