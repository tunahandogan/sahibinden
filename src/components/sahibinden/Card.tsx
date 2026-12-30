import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-card bg-white p-6 shadow-card ${className}`}>
      {children}
    </section>
  );
}

export function CardTitle({
  children,
  className = "mb-4",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={`text-[16px] font-bold leading-5 text-ink-80 ${className}`}>
      {children}
    </h2>
  );
}

/** 1px full-width divider (sahibinden ".line"). */
export function CardDivider({ className = "" }: { className?: string }) {
  return <div className={`h-px bg-shb-border ${className}`} />;
}
