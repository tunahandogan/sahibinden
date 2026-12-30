import type { Metadata } from "next";
import "./globals.css";
import { PresencePing } from "@/components/PresencePing";

export const metadata: Metadata = {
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
