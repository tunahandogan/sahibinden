"use client";

import { useActionState } from "react";
import { saveSettingsAction, type SettingsFormState } from "./actions";
import type { SiteSettings } from "@/lib/db/siteSettings";

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const [state, formAction, pending] = useActionState<
    SettingsFormState,
    FormData
  >(saveSettingsAction, { ok: false });

  return (
    <form action={formAction} className="editor-form">
      {state.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state.saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          Kaydedildi.
        </div>
      )}

      <fieldset className="editor-block">
        <legend>Site kimliği</legend>
        <div className="editor-controls">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Site başlığı
            </span>
            <input name="title" defaultValue={initial.title} className={inputCls} />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Logo URL
            </span>
            <input
              name="logoUrl"
              defaultValue={initial.logoUrl}
              placeholder="/sites/... veya https://..."
              className={inputCls}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="editor-block">
        <legend>İletişim</legend>
        <div className="editor-controls">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">
                İletişim telefonu
              </span>
              <input
                name="contactPhone"
                defaultValue={initial.contactPhone}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">
                İletişim e-postası
              </span>
              <input
                name="contactEmail"
                defaultValue={initial.contactEmail}
                className={inputCls}
              />
            </label>
          </div>
        </div>
      </fieldset>

      <fieldset className="editor-block">
        <legend>Erişim</legend>
        <div className="editor-controls">
          <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <input
              type="checkbox"
              name="maintenance"
              defaultChecked={initial.maintenance}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              <span className="block text-sm font-medium text-slate-800">
                Bakım modu
              </span>
              <span className="block text-xs text-slate-500">
                Açıkken ziyaretçiler bakım sayfasına yönlendirilir. Admin panelini
                etkilemez; sen siteyi normal görürsün.
              </span>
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
