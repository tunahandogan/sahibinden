"use client";

import { useState, type ReactNode } from "react";

/**
 * sahibinden ödeme ekranındaki onay kutusu (20×20, radius 4).
 * İşaretli: mavi dolgu + beyaz tik. Pasif: açık mavi (3D Secure gibi).
 */
export function Checkbox({
  defaultChecked = false,
  disabled = false,
  children,
  labelClassName = "text-[12px] leading-4 text-ink-80",
  className = "",
}: {
  defaultChecked?: boolean;
  disabled?: boolean;
  children: ReactNode;
  labelClassName?: string;
  className?: string;
}) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <label
      className={`flex gap-2 ${disabled ? "cursor-default" : "cursor-pointer"} ${className}`}
    >
      <span className="relative mt-px flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => setChecked(e.target.checked)}
          className="peer h-5 w-5 appearance-none rounded-[4px] border border-[rgba(17,18,20,0.4)] bg-white transition-colors checked:border-shb-blue checked:bg-shb-blue disabled:cursor-default disabled:border-[#b9d3ec] disabled:checked:border-[#b9d3ec] disabled:checked:bg-[#b9d3ec]"
        />
        <svg
          className="pointer-events-none absolute hidden h-3 w-3 text-white peer-checked:block"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.5 6.2l2.2 2.2 4.8-4.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={labelClassName}>{children}</span>
    </label>
  );
}
