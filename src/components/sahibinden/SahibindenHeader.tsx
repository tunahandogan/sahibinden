import { Icon } from "./Icon";

export function SahibindenHeader() {
  return (
    <header className="flex items-center justify-between py-3 pb-4">
      <a href="#" aria-label="sahibinden.com" className="inline-block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sites/sahibinden/logo.svg"
          alt="sahibinden.com"
          width={160}
          height={34}
          className="block h-[34px] w-[160px]"
        />
      </a>
      <span className="inline-flex items-center gap-2 text-[16px] font-semibold text-shb-green">
        <Icon name="lock" size={18} />
        Güvenli ödeme
      </span>
    </header>
  );
}
