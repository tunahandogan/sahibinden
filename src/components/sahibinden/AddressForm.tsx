"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PROVINCES } from "@/lib/sahibinden/locations";
import {
  loadAddress,
  saveAddress,
  addressErrors,
  ADDRESS_VALIDATE_EVENT,
  type AddressField,
} from "@/lib/sahibinden/address";

/* Shared field styling — matches the live sahibinden form controls. */
const BOX_BASE =
  "h-11 w-full rounded border bg-white px-4 text-[14px] leading-5 text-ink-80 transition-colors";
const NORMAL_BORDER = "border-[rgba(17,18,20,0.24)]";
const ERROR_BORDER = "border-[#e02d2d]";
const CONTROL_BASE = `${BOX_BASE} outline-none placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue`;
const MUTED = "text-[rgba(17,18,20,0.4)]";

const border = (err: boolean) => (err ? ERROR_BORDER : NORMAL_BORDER);

function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1 block text-[14px] font-bold leading-[18px] text-ink-64">
      {children}
    </label>
  );
}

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
      <Label>{label}</Label>
      {children}
      {error && <p className="mt-1 text-[12px] text-[#e02d2d]">{error}</p>}
    </div>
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

function Select({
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
        className={`${CONTROL_BASE} ${border(error)} cursor-pointer appearance-none pr-9 disabled:cursor-not-allowed disabled:bg-[#f7f7f8] disabled:opacity-60 ${
          value === "" ? MUTED : ""
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="text-ink-80">
            {opt}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );
}

function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(" ");
}

function PhoneField({
  value,
  onChange,
  error = false,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 ${BOX_BASE} ${border(error)} focus-within:border-shb-blue`}
    >
      <span className="shrink-0 text-ink-80">+90</span>
      <input
        type="text"
        inputMode="tel"
        value={value}
        onChange={(e) => onChange(formatPhone(e.target.value))}
        placeholder="555 555 5555"
        className={`w-full bg-transparent outline-none placeholder:${MUTED}`}
      />
    </div>
  );
}

export function AddressForm() {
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
  const clear = (f: AddressField) =>
    setErrors((prev) => {
      if (!prev.has(f)) return prev;
      const next = new Set(prev);
      next.delete(f);
      return next;
    });
  const err = (f: AddressField) => errors.has(f);

  // Önceki kayıttan doldur (varsa)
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

  // Her değişiklikte localStorage'a yaz (ödeme sayfası buradan okur)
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

  // "Kaydet ve ödemeye geç" eksik alanla tıklanınca hataları göster
  useEffect(() => {
    const onValidate = () => {
      const current = loadAddress();
      setErrors(new Set(current ? addressErrors(current) : []));
    };
    window.addEventListener(ADDRESS_VALIDATE_EVENT, onValidate);
    return () => window.removeEventListener(ADDRESS_VALIDATE_EVENT, onValidate);
  }, []);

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

  const REQUIRED = "Bu alan zorunludur.";

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => e.preventDefault()}
      autoComplete="off"
    >
      <Field label="Adres adı" error={err("addressName") ? REQUIRED : undefined}>
        <input
          type="text"
          value={addressName}
          onChange={(e) => {
            setAddressName(e.target.value);
            clear("addressName");
          }}
          className={`${CONTROL_BASE} ${border(err("addressName"))}`}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Ad" error={err("firstName") ? REQUIRED : undefined}>
          <input
            type="text"
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              clear("firstName");
            }}
            className={`${CONTROL_BASE} ${border(err("firstName"))}`}
          />
        </Field>
        <Field label="Soyad" error={err("lastName") ? REQUIRED : undefined}>
          <input
            type="text"
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value);
              clear("lastName");
            }}
            className={`${CONTROL_BASE} ${border(err("lastName"))}`}
          />
        </Field>
      </div>

      <Field
        label="Telefon"
        error={err("phone") ? "Geçerli bir telefon numarası girin." : undefined}
      >
        <PhoneField
          value={phone}
          onChange={(v) => {
            setPhone(v);
            clear("phone");
          }}
          error={err("phone")}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="İl" error={err("il") ? "Seçin." : undefined}>
          <Select
            value={il}
            onChange={handleIl}
            options={PROVINCES.map((p) => p.name)}
            placeholder="Seçin"
            error={err("il")}
          />
        </Field>
        <Field label="İlçe" error={err("ilce") ? "Seçin." : undefined}>
          <Select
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
        <Select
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

      <Field label="Adres" error={err("addressText") ? REQUIRED : undefined}>
        <textarea
          rows={3}
          value={addressText}
          onChange={(e) => {
            setAddressText(e.target.value);
            clear("addressText");
          }}
          placeholder="Semt, cadde, sokak vb. bilgileri girin"
          className={`h-24 w-full resize-none rounded border ${border(
            err("addressText"),
          )} bg-white px-4 py-3 text-[14px] leading-5 text-ink-80 outline-none transition-colors placeholder:text-[rgba(17,18,20,0.4)] focus:border-shb-blue`}
        />
      </Field>
    </form>
  );
}
