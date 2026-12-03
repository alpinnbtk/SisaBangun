import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/admin"); // already logged in

  return (
    <main className="mx-auto max-w-sm space-y-6 px-4 py-16">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold">Admin SisaBangun</h1>
        <p className="text-sm text-gray-500">Masuk untuk mengelola barang.</p>
      </div>
      <LoginForm />
    </main>
  );
}
