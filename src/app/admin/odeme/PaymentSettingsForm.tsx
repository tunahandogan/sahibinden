"use client";

import { useActionState } from "react";
import { savePaymentAction, type PaymentFormState } from "./actions";
import type { PaymentSettings } from "@/lib/db/paymentSettings";

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

export function PaymentSettingsForm({ initial }: { initial: PaymentSettings }) {
  const [state, formAction, pending] = useActionState<PaymentFormState, FormData>(
    savePaymentAction,
    { ok: false },
  );

  return (
    <form action={formAction} className="editor-form">
      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}
      {state.saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          Kaydedildi. Ödeme sayfasında güncellendi.
        </div>
      )}

      <fieldset className="editor-block">
        <legend>Hesap bilgileri</legend>
        <div className="editor-controls">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Alıcı adı
            </span>
            <input
              name="recipient"
              defaultValue={initial.recipient}
              placeholder="Ad Soyad"
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Ünvan
            </span>
            <input
              name="title"
              defaultValue={initial.title}
              placeholder="örn. Muhasebe Departmanı"
              className={inputCls}
            />
            <span className="mt-1 block text-xs text-slate-400">
              Alıcı adının altında gösterilir. Boş bırakılabilir.
            </span>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              IBAN
            </span>
            <input
              name="iban"
              defaultValue={initial.iban}
              placeholder="TR00 0000 0000 0000 0000 0000 00"
              className={`${inputCls} font-mono`}
            />
            <span className="mt-1 block text-xs text-slate-400">
              Boşluklu da yazabilirsin; TR + 24 rakam olarak kaydedilir.
            </span>
          </label>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-[15px] font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Kaydediliyor…" : "Kaydet"}
      </button>
    </form>
  );
}
