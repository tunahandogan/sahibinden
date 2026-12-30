"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Mobil bottom-sheet: alttan kayarak açılır (sahibinden mobil modalları).
 * Açılış/kapanışta translate-y animasyonu + arka plan karartması.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  titleDivider = false,
  children,
  footer,
  heightClass = "max-h-[85vh]",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  titleDivider?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  heightClass?: string;
}) {
  // Kapanış animasyonu bitene kadar DOM'da tut
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 300);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    // Bu mobil bir bileşen; masaüstünde (>=980px) DOM'da ama gizli durur.
    // Scroll kilidini yalnızca mobil genişlikte uygula, yoksa masaüstü
    // sayfası kaydırılamaz hâle gelir.
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 979px)").matches;
    const prev = document.body.style.overflow;
    if (isMobile) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      if (isMobile) document.body.style.overflow = prev;
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[1000]">
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
          shown ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`absolute inset-x-0 bottom-0 flex ${heightClass} flex-col rounded-t-2xl bg-white transition-transform duration-300 ease-out ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex shrink-0 justify-center pb-1 pt-3">
          <span className="h-1 w-9 rounded-full bg-[rgba(17,18,20,0.2)]" />
        </div>
        {title && (
          <h2
            className={`shrink-0 px-4 pb-4 pt-2 text-center text-[18px] font-bold text-ink-80 ${
              titleDivider ? "border-b border-shb-border" : ""
            }`}
          >
            {title}
          </h2>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-shb-border p-4">{footer}</div>
        )}
      </div>
    </div>
  );
}
