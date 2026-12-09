import type { Metadata } from "next";
import { getCategories } from "@/lib/items";
import { ItemForm } from "./ItemForm";

export const metadata: Metadata = { title: "Tambah barang" };

export default async function NewItemPage() {
  const categories = await getCategories();

  return (
    <section className="mx-auto max-w-lg space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Tambah barang</h1>
        <p className="text-sm text-gray-500">
          Kode barang dibuat otomatis. Foto ditambahkan setelah fitur upload selesai (Hari 26).
        </p>
      </div>
      <ItemForm categories={categories} />
    </section>
  );
}
