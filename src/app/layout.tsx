import type { Metadata } from "next";
import "./globals.css";
import { PresencePing } from "@/components/PresencePing";

export const metadata: Metadata = {
  // Link paylaşım önizlemesi
  openGraph: {
    title: "Sahibinden - Güvenli Ödeme",
    description: "Sahibinden - Güvenli Ödeme",
    siteName: "Sahibinden",
    images: ["https://s0.shbdn.com/assets/images/sahibinden_icon_v13012023:2c3733810101ef3b43905c80a0f37ab8.png"],
  },
  title: "Sipariş Detay - Ürün Bilgileri",
  description: "sahibinden.com Param Güvende sipariş detay",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className="font-sans antialiased">
        {children}
        <PresencePing />
      </body>
    </html>
  );
}
