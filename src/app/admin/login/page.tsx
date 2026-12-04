import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth/next-path";
import { firstParam } from "@/lib/catalog-url";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const next = safeNextPath(firstParam((await searchParams).next));

  // The proxy already handles this; kept as a second line of defense
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(next);

  return (
    <main className="mx-auto max-w-sm space-y-6 px-4 py-16">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold">Admin SisaBangun</h1>
        <p className="text-sm text-gray-500">Masuk untuk mengelola barang.</p>
      </div>
      <LoginForm next={next} />
    </main>
  );
}
