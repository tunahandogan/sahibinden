"use client";

import { useEffect } from "react";

/**
 * Sözleşme/bilgilendirme metnini gösteren modal.
 * Özet kartındaki mavi linkler bunu açar.
 */
export function AgreementModal({
  open,
  title,
  text,
  onClose,
}: {
  open: boolean;
  title: string;
  text: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-[640px] flex-col overflow-hidden rounded-lg bg-white shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-shb-border px-6 pb-4 pt-5">
          <h2 className="text-[18px] font-bold text-ink-80">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="-mr-1 flex h-8 w-8 items-center justify-center text-[20px] leading-none text-ink-64 hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto whitespace-pre-line px-6 py-5 text-[13px] leading-5 text-ink-80">
          {text}
        </div>
      </div>
    </div>
  );
}
