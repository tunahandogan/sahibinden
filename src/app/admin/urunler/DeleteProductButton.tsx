"use client";

import { deleteProductAction } from "./actions";

export function DeleteProductButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <form
      action={deleteProductAction}
      onSubmit={(e) => {
        if (!confirm(`"${title}" ürünü silinsin mi? Bu işlem geri alınamaz.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        Sil
      </button>
    </form>
  );
}
