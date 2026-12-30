import { AGREEMENTS } from "@/lib/sahibinden/agreements";

/**
 * Üç sözleşme kartı. Her kart: küçük başlık + 60px'lik kaydırmalı metin kutusu.
 * Gerçek sahibinden ".agreements__item" yapısını birebir yansıtır.
 */
export function AgreementsSection() {
  return (
    <section className="flex flex-col gap-4">
      {AGREEMENTS.map((a) => (
        <div key={a.title} className="rounded-card bg-white px-6 py-4 shadow-card">
          <p className="text-[12px] font-bold uppercase leading-4 tracking-[0.3px] text-[rgba(17,18,20,0.4)]">
            {a.title}
          </p>
          <div className="mt-2 h-[60px] overflow-y-scroll whitespace-pre-line pr-4 text-[12px] leading-[18px] text-ink-64">
            {a.text}
          </div>
        </div>
      ))}
    </section>
  );
}
