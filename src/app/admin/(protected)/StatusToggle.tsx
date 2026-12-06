"use client";

import { useOptimistic, useState, useTransition } from "react";
import { STATUS_LABEL } from "@/lib/item-format";
import type { ItemStatus } from "@/types/item";
import { setItemStatus } from "./actions";

const OPTIONS: ItemStatus[] = ["available", "reserved", "sold"];

const ACTIVE_STYLE: Record<ItemStatus, string> = {
  available: "border-green-600 bg-green-600 text-white",
  reserved: "border-yellow-400 bg-yellow-400 text-yellow-950",
  sold: "border-gray-700 bg-gray-700 text-white",
};

type StatusToggleProps = {
  itemId: string;
  title: string;
  status: ItemStatus;
};

export function StatusToggle({ itemId, title, status }: StatusToggleProps) {
  // Shows the new status immediately; falls back to `status` (server truth)
  // when the transition ends.
  const [shown, setShown] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function choose(next: ItemStatus) {
    if (next === shown) return;
    setError(null);
    startTransition(async () => {
      setShown(next);
      const result = await setItemStatus(itemId, next);
      if (result.error) setError(result.error);
    });
  }

  return (
    <div className="space-y-1">
      <div role="group" aria-label={`Status ${title}`} className="grid grid-cols-3 gap-1">
        {OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => choose(option)}
            disabled={pending}
            aria-pressed={option === shown}
            className={`min-h-11 rounded-lg border text-sm font-medium transition disabled:opacity-70 ${
              option === shown
                ? ACTIVE_STYLE[option]
                : "bg-white text-gray-700 hover:border-gray-400"
            }`}
          >
            {STATUS_LABEL[option]}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
