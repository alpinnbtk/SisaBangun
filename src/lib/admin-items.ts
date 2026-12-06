import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Admin reads use the cookie client (role: authenticated), not supabasePublic.
const ADMIN_ITEM_SELECT =
  "id, code, slug, title, quantity, unit, status, updated_at, category:categories!inner(name), photos:item_photos(storage_path, sort_order)";

export async function getAdminItems() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("items")
    .select(ADMIN_ITEM_SELECT)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false }); // recently touched first

  if (error) throw new Error(`getAdminItems: ${error.message}`);

  return data.map((item) => ({
    ...item,
    cover: [...item.photos].sort((a, b) => a.sort_order - b.sort_order)[0] ?? null,
  }));
}

export type AdminItem = Awaited<ReturnType<typeof getAdminItems>>[number];
