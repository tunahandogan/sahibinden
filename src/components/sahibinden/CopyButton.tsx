"use client";

import { useState } from "react";

export function CopyButton({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      /* yoksay */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`shrink-0 rounded-md border border-shb-border px-2.5 py-1 text-[12px] font-medium transition ${
        done ? "border-shb-green text-shb-green" : "text-shb-blue hover:bg-shb-imgbg"
      } ${className}`}
    >
      {done ? "Kopyalandı" : "Kopyala"}
    </button>
  );
}
