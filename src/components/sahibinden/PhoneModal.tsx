"use client";

import { useState } from "react";

/**
 * Ödeme sayfası ilk açıldığında gelen modal:
 * "Cep telefon numaranız kayıtlı değil".
 */
export function PhoneModal() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[rgba(17,18,20,0.4)] px-4">
      <div className="w-[600px] max-w-full rounded-[8px] bg-white p-6">
        <h2 className="text-[24px] font-bold leading-8 text-ink-80">
          Cep telefon numaranız kayıtlı değil
        </h2>
        <p className="mt-4 text-[14px] leading-5 text-ink-80">
          Kayıtlı kartlarınızı görüntülemek ya da yeni kart kaydedebilmek için
          önce cep telefonu numaranızı ekleyin.
        </p>
        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-11 rounded border border-shb-blue px-4 text-[14px] font-bold text-shb-blue transition-colors hover:bg-[#edf6fe]"
          >
            Daha sonra
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-11 rounded bg-shb-blue px-4 text-[14px] font-bold text-white transition-colors hover:bg-shb-blue-hover"
          >
            Ekle
          </button>
        </div>
      </div>
    </div>
  );
}
