import type { ReactNode } from "react";

export function Person({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 text-[15px] font-semibold leading-5 text-[#182f28]">{name || "—"}</div>
      {children}
    </div>
  );
}
