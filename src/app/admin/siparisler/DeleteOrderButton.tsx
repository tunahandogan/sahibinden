"use client";

import { deleteDemoOrder } from "./actions";

export function DeleteOrderButton({ id }: { id: string }) {
  return (
    <form
      action={deleteDemoOrder}
      onSubmit={(event) => {
        if (!confirm("Bu demo siparişini silmek istediğinize emin misiniz?")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
      >
        Sil
      </button>
    </form>
  );
}
