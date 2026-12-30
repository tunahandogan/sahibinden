"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  addAdminAction,
  type SecFormState,
} from "./actions";

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const btnCls =
  "flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-[15px] font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60";

function Alert({ state }: { state: SecFormState }) {
  if (state.error)
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
        {state.error}
      </div>
    );
  if (state.done)
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
        {state.done}
      </div>
    );
  return null;
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<SecFormState, FormData>(
    changePasswordAction,
    { ok: false },
  );
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Mevcut şifre
        </span>
        <input type="password" name="current" autoComplete="current-password" className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Yeni şifre
        </span>
        <input type="password" name="next" autoComplete="new-password" className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Yeni şifre (tekrar)
        </span>
        <input type="password" name="next2" autoComplete="new-password" className={inputCls} />
      </label>
      <button type="submit" disabled={pending} className={btnCls}>
        {pending ? "Güncelleniyor…" : "Şifreyi değiştir"}
      </button>
    </form>
  );
}

export function AddAdminForm() {
  const [state, action, pending] = useActionState<SecFormState, FormData>(
    addAdminAction,
    { ok: false },
  );
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Kullanıcı adı
        </span>
        <input name="username" autoComplete="off" className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Şifre
        </span>
        <input type="password" name="password" autoComplete="new-password" className={inputCls} />
      </label>
      <button type="submit" disabled={pending} className={btnCls}>
        {pending ? "Ekleniyor…" : "Admin ekle"}
      </button>
    </form>
  );
}
