"use client";

import { useState, type ReactNode } from "react";
import { Card, CardTitle, CardDivider } from "./Card";
import { Checkbox } from "./Checkbox";
import { InstallmentModal } from "./InstallmentModal";
import type { InstallmentPlan } from "@/lib/sahibinden/installments";

const CONTROL =
  "h-11 rounded border border-[rgba(17,18,20,0.24)] bg-white px-4 text-[14px] leading-5 text-ink-80 outline-none transition-colors placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue";

function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1 block text-[14px] font-bold leading-[18px] text-ink-64">
      {children}
    </label>
  );
}

function Chevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[rgba(17,18,20,0.4)]"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MiniSelect({
  options,
  placeholder,
}: {
  options: string[];
  placeholder: string;
}) {
  const [value, setValue] = useState("");
  return (
    <div className="relative w-[102px]">
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`${CONTROL} w-full cursor-pointer appearance-none pr-8 ${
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
      <Chevron />
    </div>
  );
}

const MONTHS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);
const YEARS = Array.from({ length: 26 }, (_, i) => String(26 + i));

export function CardPaymentForm({ plans }: { plans?: InstallmentPlan[] }) {
  const [taksitOpen, setTaksitOpen] = useState(false);
  return (
    <Card>
      <div className="flex items-start justify-between">
        <CardTitle className="mb-2">Kart ile öde</CardTitle>
        <button
          type="button"
          onClick={() => setTaksitOpen(true)}
          className="text-[14px] font-bold text-shb-blue"
        >
          Taksit seçenekleri
        </button>
      </div>
      <CardDivider />
      <InstallmentModal
        open={taksitOpen}
        onClose={() => setTaksitOpen(false)}
        plans={plans}
      />

      <div className="mt-5">
        <Label>Kart üzerindeki ad soyad</Label>
        <input type="text" placeholder="Ad soyad" className={`${CONTROL} w-[330px]`} />
      </div>

      <div className="mt-5">
        <Label>Kart numarası</Label>
        <input type="text" inputMode="numeric" className={`${CONTROL} w-[330px]`} />
      </div>

      <div className="mt-5 flex items-end gap-4">
        <div>
          <Label>Son kullanma tarihi</Label>
          <div className="flex gap-2">
            <MiniSelect options={MONTHS} placeholder="Ay" />
            <MiniSelect options={YEARS} placeholder="Yıl" />
          </div>
        </div>
        <div>
          <Label>
            <span className="inline-flex items-center gap-1">
              CVV
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                className="text-[rgba(17,18,20,0.4)]"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2" />
                <path
                  d="M8 7.2v3.2M8 5.3h.01"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </Label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            className={`${CONTROL} w-[102px]`}
          />
        </div>
      </div>

      <div className="mt-5">
        <Checkbox
          defaultChecked
          disabled
          labelClassName="text-[14px] leading-[18px] text-[rgba(17,18,20,0.4)]"
        >
          3D Secure ile ödeme yapmak istiyorum.
        </Checkbox>
      </div>
    </Card>
  );
}
