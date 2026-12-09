import type { Metadata } from "next";
import Image from "next/image";
import { getAdminItems } from "@/lib/admin-items";
import { STATUS_LABEL, formatQuantity } from "@/lib/item-format";
import { photoUrl } from "@/lib/items";
import type { ItemStatus } from "@/types/item";
import { StatusToggle } from "./StatusToggle";
import Link from "next/link";
import { firstParam } from "@/lib/catalog-url";

export const metadata: Metadata = { title: "Barang" };

const STATUSES: ItemStatus[] = ["available", "reserved", "sold"];

export default async function AdminHomePage({ searchParams }: PageProps<"/admin">) {
  const created = firstParam((await searchParams).baru);
  const items = await getAdminItems();
  const counts = Object.fromEntries(
    STATUSES.map((s) => [s, items.filter((i) => i.status === s).length]),
  ) as Record<ItemStatus, number>;

  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Barang</h1>
          <p className="text-sm text-gray-500">
            {STATUSES.map((s) => `${counts[s]} ${STATUS_LABEL[s].toLowerCase()}`).join(" · ")}
          </p>
        </div>
        <Link
          href="/admin/barang/baru"
          className="flex min-h-11 shrink-0 items-center rounded-lg bg-green-600 px-4 font-semibold text-white hover:bg-green-700"
        >
          + Tambah
        </Link>
      </div>

      {created && /^SB-\d{4}$/.test(created) && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-900">
          Barang <strong>{created}</strong> berhasil ditambahkan.
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-gray-500">
          Belum ada barang. Form tambah barang dibuat di Hari 22.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="space-y-3 rounded-lg border bg-white p-3">
              <div className="flex gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
                  {item.cover && (
                    <Image
                      src={photoUrl(item.cover.storage_path)}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">
                    {item.code} · {item.category.name}
                  </p>
                  <p className="truncate font-semibold">{item.title}</p>
                  <p className="text-sm text-gray-600">
                    Stok: {formatQuantity(item.quantity, item.unit)}
                  </p>
                </div>
                <a
                  href={`/barang/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start text-sm text-green-700 underline"
                >
                  Lihat
                </a>
              </div>
              <StatusToggle itemId={item.id} title={item.title} status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
