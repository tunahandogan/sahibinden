import Link from "next/link";

export function OrderViews({ addresses = false }: { addresses?: boolean }) {
  return (
    <nav aria-label="İşlemler" className="record-tabs">
      {["Siparişler", "Adresler"].map((name, index) => (
        <Link
          key={name}
          href={index ? "/admin/adresler" : "/admin/siparisler"}
          aria-current={Number(addresses) === index ? "page" : undefined}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
