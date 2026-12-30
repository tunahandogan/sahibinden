"use client";

import { deleteAddressAction } from "./actions";

export function DeleteAddressButton({ id }: { id: string }) {
  return (
    <form
      action={deleteAddressAction}
      onSubmit={(e) => {
        if (!confirm("Bu adres kaydını silmek istediğinize emin misiniz?")) {
          e.preventDefault();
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
