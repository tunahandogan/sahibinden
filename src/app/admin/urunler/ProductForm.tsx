"use client";

import { useActionState, useState } from "react";
import type { FormState } from "./actions";
import type { Product } from "@/lib/sahibinden/product-types";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  initial?: Product;
  mode: "create" | "edit";
  submitLabel: string;
};

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export function ProductForm({ action, initial, mode, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    { ok: false },
  );

  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
        credentials: "same-origin",
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; url?: string; error?: string }
        | null;
      if (res.ok && data?.ok && data.url) {
        setImageUrl(data.url);
      } else {
        setUploadError(data?.error ?? "Yüklenemedi.");
      }
    } catch {
      setUploadError("Bağlantı hatası.");
    } finally {
      setUploading(false);
    }
  }

  const pct = (v: number | undefined, d: number) =>
    v === undefined ? d : Math.round(v * 10000) / 100;

  return (
    <form action={formAction} className="editor-form">
      {mode === "edit" && (
        <input type="hidden" name="id" value={initial?.id ?? ""} />
      )}

      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      <fieldset className="editor-block">
        <legend>Ürün bilgileri</legend>
        <div className="editor-controls">
          <Field label="Başlık">
            <input
              name="title"
              required
              defaultValue={initial?.title ?? ""}
              className={inputCls}
            />
          </Field>

          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Görsel
            </span>
            <input type="hidden" name="imageUrl" value={imageUrl} />
            <div className="flex flex-col items-start gap-4 sm:flex-row">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt="Önizleme"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-slate-400">Görsel yok</span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <label className="inline-flex focus-within:ring-2 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={onFile}
                    disabled={uploading}
                    className="sr-only"
                  />
                  {uploading ? "Yükleniyor…" : "Görsel yükle"}
                </label>
                {imageUrl && !uploading && (
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="ml-2 text-sm font-medium text-slate-400 hover:text-red-600"
                  >
                    Kaldır
                  </button>
                )}
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  aria-label="Görsel adresi" placeholder="Görsel adresini yapıştır"
                  className={inputCls}
                />
                {uploadError && (
                  <p className="text-xs text-red-600">{uploadError}</p>
                )}
                <p className="text-xs text-slate-400">PNG, JPG, WEBP, GIF · en fazla 5 MB</p>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <fieldset className="editor-block">
        <legend>Fiyat ve teslimat</legend>
        <div className="editor-controls">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Birim fiyat (TL)">
              <input
                name="unitPrice"
                type="number"
                step="0.01"
                min="0"
                defaultValue={initial?.unitPrice ?? 0}
                className={inputCls}
              />
            </Field>
            <Field label="Kargo ücreti (TL)" hint="0 = Ücretsiz">
              <input
                name="shippingFee"
                type="number"
                step="0.01"
                min="0"
                defaultValue={initial?.shippingFee ?? 0}
                className={inputCls}
              />
            </Field>
            <Field label="Param Güvende hizmet (%)">
              <input
                name="paramGuvendeRatePct"
                type="number"
                step="0.01"
                min="0"
                defaultValue={pct(initial?.paramGuvendeRate, 5)}
                className={inputCls}
              />
            </Field>
            <Field label="İş günü (kargoya veriliş)">
              <input
                name="shipsInBusinessDays"
                type="number"
                step="1"
                min="0"
                defaultValue={initial?.shipsInBusinessDays ?? 1}
                className={inputCls}
              />
            </Field>
            <Field label="Taksit sayısı">
              <input
                name="installmentMonths"
                type="number"
                step="1"
                min="1"
                defaultValue={initial?.installmentMonths ?? 3}
                className={inputCls}
              />
            </Field>
            <Field label="Taksit vade farkı (%)" hint="Taksitli toplamı belirler">
              <input
                name="installmentSurchargePct"
                type="number"
                step="0.01"
                min="0"
                defaultValue={pct(initial?.installmentSurchargeRate, 8.08)}
                className={inputCls}
              />
            </Field>
          </div>
        </div>
      </fieldset>

      <fieldset className="editor-block">
        <legend>Yayın ayarları</legend>
        <div className="editor-controls">
          <Field label="Açıklama / not" hint="Ürün kartı altındaki bilgi (opsiyonel)">
            <textarea
              name="description"
              rows={2}
              defaultValue={initial?.description ?? ""}
              className={inputCls}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sıralama">
              <input
                name="sortOrder"
                type="number"
                step="1"
                defaultValue={initial?.sortOrder ?? 0}
                className={inputCls}
              />
            </Field>
            <label className="flex items-center gap-2.5 pt-7">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={initial?.isActive ?? true}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">
                Aktif (sitede görünür)
              </span>
            </label>
          </div>

          {mode === "create" && (
            <Field label="Özel ID (opsiyonel)" hint="Boş bırakırsan otomatik üretilir">
              <input name="id" defaultValue="" className={inputCls} />
            </Field>
          )}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-[15px] font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {pending ? "Kaydediliyor…" : submitLabel}
        </button>
        <a
          href="/admin/urunler"
          className="text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          Vazgeç
        </a>
      </div>
    </form>
  );
}
