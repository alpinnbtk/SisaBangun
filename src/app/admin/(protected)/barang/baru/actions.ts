"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { itemInputSchema } from "@/lib/item-schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CreateItemState = {
  error: string | null;
  fieldErrors: Record<string, string[] | undefined>;
  values: Record<string, string>; // re-fill the form after an error
};

export async function createItem(
  _prev: CreateItemState,
  formData: FormData,
): Promise<CreateItemState> {
  const values = Object.fromEntries(
    [...formData.entries()].filter(([key, v]) => !key.startsWith("$") && typeof v === "string"),
  ) as Record<string, string>;

  // 1. Validate (Server Actions are public endpoints)
  const parsed = itemInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      error: "Periksa lagi isian yang ditandai merah.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values,
    };
  }

  // 2. Who is asking?
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi berakhir. Silakan masuk lagi.", fieldErrors: {}, values };

  // 3. Insert — GRANT, RLS and constraints are the final gate
  const { data, error } = await supabase.from("items").insert(parsed.data).select("code").single();

  if (error) {
    console.error("createItem:", error.code, error.message);
    const message =
      error.code === "42501"
        ? "Akun ini tidak punya izin menambah barang."
        : error.code === "23503"
          ? "Kategori tidak ditemukan."
          : "Gagal menyimpan. Coba lagi.";
    return { error: message, fieldErrors: {}, values };
  }

  revalidatePath("/admin");
  redirect(`/admin?baru=${data.code}`);
}
