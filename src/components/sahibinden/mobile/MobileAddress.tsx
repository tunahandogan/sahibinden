"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PROVINCES } from "@/lib/sahibinden/locations";
import {
  loadAddress,
  saveAddress,
  submitAddress,
  addressErrors,
  type AddressField,
} from "@/lib/sahibinden/address";
import { MobileAppBar, SectionBand } from "./ui";

const FIELD_BASE =
  "w-full border-0 border-b bg-transparent pb-2 pt-1 text-[16px] leading-5 text-ink-80 outline-none transition-colors placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue";
const NORMAL = "border-shb-border";
const ERROR = "border-[#e02d2d]";
const MUTED = "text-[rgba(17,18,20,0.4)]";
const bb = (e: boolean) => (e ? ERROR : NORMAL);

function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-[13px] font-bold leading-[18px] text-ink-64">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-[12px] text-[#e02d2d]">{error}</p>}
    </div>
  );
}

function MobileSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  error = false,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  disabled?: boolean;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD_BASE} ${bb(error)} cursor-pointer appearance-none pr-6 disabled:cursor-not-allowed disabled:opacity-50 ${
          value === "" ? MUTED : ""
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

function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(" ");
}

export function MobileAddress() {
  const router = useRouter();
  const params = useSearchParams();
  const itemId = params.get("itemId") ?? "6b3387f8886b70bfe2da3ddb";

  const [addressName, setAddressName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [addressText, setAddressText] = useState("");
  const [il, setIl] = useState("");
  const [ilce, setIlce] = useState("");
  const [mahalle, setMahalle] = useState("");
  const [phone, setPhone] = useState("");

  const [mahalleler, setMahalleler] = useState<string[]>([]);
  const [mahalleLoading, setMahalleLoading] = useState(false);

  const [errors, setErrors] = useState<Set<AddressField>>(new Set());
  const err = (f: AddressField) => errors.has(f);
  const clear = (f: AddressField) =>
    setErrors((prev) => {
      if (!prev.has(f)) return prev;
      const next = new Set(prev);
      next.delete(f);
      return next;
    });

  function handleSave() {
    const current = {
      addressName,
      firstName,
      lastName,
      phone,
      il,
      ilce,
      mahalle,
      addressText,
    };
    const errs = addressErrors(current);
    if (errs.length) {
      setErrors(new Set(errs));
      return;
    }
    void submitAddress(current, itemId);
    router.push(`/param-guvende-odeme?itemId=${itemId}`);
  }

  useEffect(() => {
    const saved = loadAddress();
    if (!saved) return;
    setAddressName(saved.addressName);
    setFirstName(saved.firstName);
    setLastName(saved.lastName);
    setAddressText(saved.addressText);
    setIl(saved.il);
    setIlce(saved.ilce);
    setMahalle(saved.mahalle);
    setPhone(saved.phone);
  }, []);

  useEffect(() => {
    saveAddress({
      addressName,
      firstName,
      lastName,
      phone,
      il,
      ilce,
      mahalle,
      addressText,
    });
  }, [addressName, firstName, lastName, phone, il, ilce, mahalle, addressText]);

  const province = PROVINCES.find((p) => p.name === il);
  const districts = province?.districts ?? [];
  const districtId = districts.find((d) => d.name === ilce)?.id;

  function handleIl(v: string) {
    setIl(v);
    setIlce("");
    setMahalle("");
    setMahalleler([]);
    clear("il");
  }
  function handleIlce(v: string) {
    setIlce(v);
    setMahalle("");
    clear("ilce");
  }

  useEffect(() => {
    if (!districtId) {
      setMahalleler([]);
      return;
    }
    let active = true;
    setMahalleLoading(true);
    fetch(`/api/sahibinden/neighborhoods?districtId=${districtId}`)
      .then((r) => r.json())
      .then((j: { neighborhoods?: string[] }) => {
        if (active) setMahalleler(j.neighborhoods ?? []);
      })
      .catch(() => {
        if (active) setMahalleler([]);
      })
      .finally(() => {
        if (active) setMahalleLoading(false);
      });
    return () => {
      active = false;
    };
  }, [districtId]);

  return (
    <div className="min-h-screen bg-white pb-[88px]">
      <MobileAppBar title="Teslimat adresi" />

      <SectionBand>Adres bilgileri</SectionBand>

      <form
        className="space-y-5 px-4 py-5"
        onSubmit={(e) => e.preventDefault()}
        autoComplete="off"
      >
        <Field
          label="Adres adı"
          error={err("addressName") ? "Bu alan zorunludur." : undefined}
        >
          <input
            type="text"
            value={addressName}
            onChange={(e) => {
              setAddressName(e.target.value);
              clear("addressName");
            }}
            className={`${FIELD_BASE} ${bb(err("addressName"))}`}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Ad" error={err("firstName") ? "Zorunlu." : undefined}>
            <input
              type="text"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                clear("firstName");
              }}
              className={`${FIELD_BASE} ${bb(err("firstName"))}`}
            />
          </Field>
          <Field label="Soyad" error={err("lastName") ? "Zorunlu." : undefined}>
            <input
              type="text"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                clear("lastName");
              }}
              className={`${FIELD_BASE} ${bb(err("lastName"))}`}
            />
          </Field>
        </div>

        <Field
          label="Telefon"
          error={err("phone") ? "Geçerli bir telefon numarası girin." : undefined}
        >
          <div
            className={`flex items-center gap-2 border-b ${bb(
              err("phone"),
            )} pb-2 pt-1 focus-within:border-shb-blue`}
          >
            <span className="shrink-0 text-[16px] text-ink-80">+90</span>
            <input
              type="text"
              inputMode="tel"
              value={phone}
              onChange={(e) => {
                setPhone(formatPhone(e.target.value));
                clear("phone");
              }}
              placeholder="555 555 5555"
              className="w-full bg-transparent text-[16px] text-ink-80 outline-none placeholder:text-[rgba(17,18,20,0.4)]"
            />
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="İl" error={err("il") ? "Seçin." : undefined}>
            <MobileSelect
              value={il}
              onChange={handleIl}
              options={PROVINCES.map((p) => p.name)}
              placeholder="Seçin"
              error={err("il")}
            />
          </Field>
          <Field label="İlçe" error={err("ilce") ? "Seçin." : undefined}>
            <MobileSelect
              value={ilce}
              onChange={handleIlce}
              options={districts.map((d) => d.name)}
              placeholder="Seçin"
              disabled={!il}
              error={err("ilce")}
            />
          </Field>
        </div>

        <Field label="Mahalle" error={err("mahalle") ? "Seçin." : undefined}>
          <MobileSelect
            value={mahalle}
            onChange={(v) => {
              setMahalle(v);
              clear("mahalle");
            }}
            options={mahalleler}
            placeholder={mahalleLoading ? "Yükleniyor..." : "Seçin"}
            disabled={!ilce || mahalleLoading}
            error={err("mahalle")}
          />
        </Field>

        <Field
          label="Adres"
          error={err("addressText") ? "Bu alan zorunludur." : undefined}
        >
          <textarea
            rows={3}
            value={addressText}
            onChange={(e) => {
              setAddressText(e.target.value);
              clear("addressText");
            }}
            placeholder="Semt, cadde, sokak vb. bilgileri girin"
            className={`h-24 w-full resize-none border-0 border-b ${bb(
              err("addressText"),
            )} bg-transparent pb-2 pt-1 text-[16px] leading-5 text-ink-80 outline-none transition-colors placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue`}
          />
        </Field>
      </form>

      {/* Sabit alt buton */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-shb-border bg-white px-4 py-3">
        <button
          type="button"
          onClick={handleSave}
          className="h-11 w-full rounded-[4px] bg-shb-blue text-[15px] font-bold text-white"
        >
          Kaydet ve ödemeye geç
        </button>
      </div>
    </div>
  );
}
