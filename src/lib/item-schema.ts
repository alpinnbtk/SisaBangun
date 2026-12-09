import { z } from "zod";
import type { ItemCondition, ItemUnit } from "@/types/item";

// `satisfies` makes TypeScript complain if these drift from the DB enums
const UNITS = ["buah", "m2", "meter", "lonjor"] as const satisfies readonly ItemUnit[];
const CONDITIONS = ["good", "usable", "needs_repair"] as const satisfies readonly ItemCondition[];

// "" → undefined (so "required" errors fire), "12,5" → 12.5
function toNumber(value: unknown) {
  if (typeof value !== "string") return value;
  const s = value.trim().replace(",", ".");
  return s === "" ? undefined : Number(s);
}

// "" → null (Nego), "150.000" → 150000
function toRupiah(value: unknown) {
  if (typeof value !== "string") return value;
  const s = value.replace(/[.\s]/g, "");
  return s === "" ? null : Number(s.replace(",", "."));
}

export const itemInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { error: "Nama barang minimal 3 huruf." })
    .max(120, { error: "Nama barang maksimal 120 huruf." }),
  description: z
    .string()
    .trim()
    .max(2000, { error: "Deskripsi maksimal 2000 huruf." })
    .optional()
    .transform((s) => (s ? s : null)),
  category_id: z.preprocess(
    toNumber,
    z.number({ error: "Pilih kategori." }).int().positive({ error: "Pilih kategori." }),
  ),
  condition: z.enum(CONDITIONS, { error: "Pilih kondisi barang." }),
  quantity: z.preprocess(
    toNumber,
    z
      .number({ error: "Isi jumlah dengan angka." })
      .positive({ error: "Jumlah harus lebih dari 0." })
      .max(1_000_000, { error: "Jumlah terlalu besar." }),
  ),
  unit: z.enum(UNITS, { error: "Pilih satuan." }),
  price_per_unit: z.preprocess(
    toRupiah,
    z
      .number({ error: "Isi harga dengan angka, atau kosongkan untuk Nego." })
      .int({ error: "Harga harus angka bulat (rupiah)." })
      .positive({ error: "Harga harus lebih dari 0." })
      .max(1_000_000_000, { error: "Harga terlalu besar." })
      .nullable(),
  ),
  location_area: z
    .string()
    .trim()
    .min(2, { error: "Isi lokasi pengambilan." })
    .max(60, { error: "Lokasi maksimal 60 huruf." }),
});

export type ItemInput = z.infer<typeof itemInputSchema>;
