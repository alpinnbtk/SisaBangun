"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CONDITION_LABEL, UNIT_LABEL } from "@/lib/item-format";
import type { Category, ItemCondition, ItemUnit } from "@/types/item";
import { createItem, type CreateItemState } from "./actions";

const initialState: CreateItemState = { error: null, fieldErrors: {}, values: {} };

const CONDITIONS = Object.keys(CONDITION_LABEL) as ItemCondition[];
const UNITS = Object.keys(UNIT_LABEL) as ItemUnit[];

const inputClass = "mt-1 block min-h-12 w-full rounded-lg border bg-white px-3 text-base";

// Declared outside ItemForm so React keeps the same component between renders
function FieldError({ messages }: { messages?: string[] }) {
  const message = messages?.[0];
  return message ? <p className="mt-1 text-sm text-red-700">{message}</p> : null;
}

export function ItemForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createItem, initialState);
  const v = state.values;

  return (
    <form action={formAction} className="space-y-5">
      <label className="block text-sm font-medium">
        Nama barang
        <input
          name="title"
          required
          minLength={3}
          maxLength={120}
          defaultValue={v.title}
          placeholder="Contoh: Pipa PVC 3 inch"
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors.title} />
      </label>

      <label className="block text-sm font-medium">
        Kategori
        <select
          name="category_id"
          required
          defaultValue={v.category_id ?? ""}
          className={inputClass}
        >
          <option value="" disabled>
            Pilih kategori…
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <FieldError messages={state.fieldErrors.category_id} />
      </label>

      <fieldset>
        <legend className="text-sm font-medium">Kondisi</legend>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {CONDITIONS.map((c) => (
            <label
              key={c}
              className="flex min-h-12 items-center justify-center rounded-lg border bg-white px-2 text-center text-sm has-[:checked]:border-green-700 has-[:checked]:bg-green-50"
            >
              <input
                type="radio"
                name="condition"
                value={c}
                required
                defaultChecked={(v.condition ?? "good") === c}
                className="sr-only"
              />
              {CONDITION_LABEL[c]}
            </label>
          ))}
        </div>
        <FieldError messages={state.fieldErrors.condition} />
      </fieldset>

      <div className="grid grid-cols-[2fr_1fr] gap-2">
        <label className="block text-sm font-medium">
          Jumlah stok
          <input
            name="quantity"
            inputMode="decimal"
            required
            defaultValue={v.quantity}
            placeholder="Contoh: 25"
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium">
          Satuan
          <select name="unit" defaultValue={v.unit ?? "buah"} className={inputClass}>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {UNIT_LABEL[u]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <FieldError messages={state.fieldErrors.quantity} />
      <FieldError messages={state.fieldErrors.unit} />

      <label className="block text-sm font-medium">
        Harga per satuan (Rp)
        <input
          name="price_per_unit"
          inputMode="numeric"
          defaultValue={v.price_per_unit}
          placeholder="Kosongkan kalau Nego"
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors.price_per_unit} />
      </label>

      <label className="block text-sm font-medium">
        Lokasi pengambilan (nama daerah saja)
        <input
          name="location_area"
          required
          defaultValue={v.location_area ?? "Malang"}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors.location_area} />
      </label>

      <label className="block text-sm font-medium">
        Deskripsi (opsional)
        <textarea
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={v.description}
          placeholder="Ukuran, merek, catatan kondisi…"
          className={`${inputClass} py-2`}
        />
        <FieldError messages={state.fieldErrors.description} />
      </label>

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}

      <div className="flex gap-2">
        <Link
          href="/admin"
          className="flex min-h-12 flex-1 items-center justify-center rounded-lg border"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 flex-[2] rounded-lg bg-green-600 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
        >
          {pending ? "Menyimpan…" : "Simpan barang"}
        </button>
      </div>
    </form>
  );
}
