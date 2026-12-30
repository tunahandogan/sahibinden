"use client";

import { useId, useRef, type ReactNode } from "react";

export function ContactDialog({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="contact-trigger inline-flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[13px] font-semibold text-blue-800 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        Kişi bilgileri
        <svg aria-hidden="true" className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="person-dialog m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 text-left text-sm text-slate-800 shadow-xl backdrop:bg-slate-950/50"
      >
        <div className="p-5 [overflow-wrap:anywhere]">
          <div className="person-dialog-title">
            <h2 id={titleId} className="text-lg font-semibold">Kişi bilgileri</h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="rounded-lg bg-slate-100 px-3 py-2 font-medium hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Kapat
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
