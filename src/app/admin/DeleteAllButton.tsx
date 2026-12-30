"use client";

import { useState } from "react";
import { countForDeletion, deleteAllRecords } from "./bulkDelete";

type Props = { list: "orders" | "addresses"; cutoff: string };

export function DeleteAllButton({ list, cutoff }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const label = list === "orders" ? "Tüm siparişleri sil" : "Tüm adresleri sil";

  async function handleDelete() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const count = await countForDeletion(list, cutoff);
      if (count === null) return setError("Kayıt sayısı alınamadı. Silme işlemi başlatılmadı.");
      if (!count) return setError("Silinecek kayıt kalmadı. Sayfayı yenileyin.");
      const scope = list === "orders"
        ? `${count} sipariş silinecek. Adresler korunacak.`
        : `${count} adres silinecek. Siparişler korunacak ancak bağlı adresler artık görünmeyecek.`;
      if (!window.confirm(`${scope}\n\nListede görünmeyen kayıtlar da dahil. Bu işlem geri alınamaz. Devam edilsin mi?`)) return;
      setError(await deleteAllRecords(list, cutoff, count));
    } catch {
      setError("İşlem sonucu alınamadı. Listeyi yenileyip kontrol edin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2">
      <button type="button" disabled={busy} onClick={handleDelete}
        className="rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
        {busy ? "İşleniyor…" : label}
      </button>
      {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
