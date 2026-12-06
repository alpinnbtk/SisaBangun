"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ItemStatus } from "@/types/item";

const STATUSES: readonly string[] = ["available", "reserved", "sold"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function logout() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export type ActionResult = { error: string | null };

export async function setItemStatus(itemId: string, status: ItemStatus): Promise<ActionResult> {
  // Server Actions are public HTTP endpoints: never trust the arguments.
  if (!UUID.test(itemId) || !STATUSES.includes(status)) {
    return { error: "Permintaan tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi berakhir. Silakan masuk lagi." };

  const { data, error } = await supabase
    .from("items")
    .update({ status })
    .eq("id", itemId)
    .select("status")
    .maybeSingle();

  if (error) {
    console.error("setItemStatus:", error.message); // visible in Vercel logs
    return { error: "Gagal menyimpan. Coba lagi." };
  }

  // RLS blocks silently: 0 rows instead of an error (Day 18 lesson)
  if (!data) return { error: "Akun ini tidak punya izin mengubah barang." };

  revalidatePath("/admin");

  // The DB trigger keeps items with 0 stock as 'sold'
  if (data.status !== status) {
    return { error: "Stok barang ini 0, jadi tetap Terjual. Ubah stoknya dulu." };
  }
  return { error: null };
}
