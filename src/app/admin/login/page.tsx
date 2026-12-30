import "../admin.css";
import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin Giriş", robots: { index: false } };
export const dynamic = "force-dynamic";

function safeNext(raw: string | string[] | undefined): string {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (typeof v !== "string" || !v.startsWith("/admin")) return "/admin";
  try {
    const url = new URL(v, "https://admin.invalid");
    if (url.origin === "https://admin.invalid" &&
        (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) &&
        url.pathname !== "/admin/login") {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    return "/admin";
  }
  return "/admin";
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const target = safeNext(next);

  return (
    <main className="workspace-login">
      <div className="login-fields">
        <h1>Yönetici girişi</h1>
        <LoginForm next={target} />
      </div>
    </main>
  );
}
