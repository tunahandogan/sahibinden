"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export const APPBAR_BG = "#32628d";

/** Mavi mobil üst bar: geri oku, ortalı başlık, kapat (X). */
export function MobileAppBar({
  title,
  showBack = true,
}: {
  title: string;
  showBack?: boolean;
}) {
  const router = useRouter();
  return (
    <header
      className="sticky top-0 z-40 flex h-[50px] items-center justify-between px-3 text-white"
      style={{ backgroundColor: APPBAR_BG }}
    >
      {showBack ? (
        <button
          type="button"
          aria-label="Geri dön"
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      ) : (
        <span className="h-8 w-8" />
      )}
      <h1 className="truncate text-[18px] font-bold">{title}</h1>
      <button
        type="button"
        aria-label="Kapat"
        onClick={() => router.back()}
        className="flex h-8 w-8 items-center justify-center"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </header>
  );
}

/** Gri bölüm bandı (TESLİMAT ADRESİ, KART İLE ÖDE, SÖZLEŞMELER ...). */
export function SectionBand({
  children,
  right,
}: {
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flex h-10 items-center justify-between bg-shb-imgbg px-4">
      <span className="text-[12px] font-normal uppercase tracking-[0.3px] text-ink-64">
        {children}
      </span>
      {right}
    </div>
  );
}

const MFIELD =
  "w-full border-0 border-b border-shb-border bg-transparent pb-2 pt-1 text-[16px] leading-5 text-ink-80 outline-none transition-colors placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue";

/** Mobil alt-çizgi (underline) metin kutusu. */
export function MInput({
  placeholder,
  value,
  onChange,
  inputMode,
  maxLength,
  className = "",
}: {
  placeholder: string;
  value?: string;
  onChange?: (v: string) => void;
  inputMode?: "text" | "numeric" | "tel";
  maxLength?: number;
  className?: string;
}) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      inputMode={inputMode}
      maxLength={maxLength}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      className={`${MFIELD} ${className}`}
    />
  );
}

/** Mobil alt-çizgi select (Ay / Yıl). */
export function MSelect({
  placeholder,
  options,
}: {
  placeholder: string;
  options: string[];
}) {
  const [value, setValue] = useState("");
  return (
    <div className="relative w-full">
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`${MFIELD} cursor-pointer appearance-none pr-6 ${
          value === "" ? "text-[rgba(17,18,20,0.4)]" : ""
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink-80">
            {o}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-ink-64"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
