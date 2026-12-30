import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { listAdmins, type AdminUserRow } from "@/lib/db/adminUsers";
import { listLoginAttempts, type LoginAttempt } from "@/lib/db/loginAttempts";
import { AdminHeader } from "../AdminHeader";
import { ChangePasswordForm, AddAdminForm } from "./SecurityForms";

export const metadata: Metadata = {
  title: "Güvenlik",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

function fmt(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function SecurityPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  let admins: AdminUserRow[] = [];
  try {
    admins = await listAdmins();
  } catch {
    admins = [];
  }

  let attempts: LoginAttempt[] = [];
  let attemptsMissing = false;
  try {
    attempts = await listLoginAttempts(50);
  } catch {
    attemptsMissing = true;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="security" />
      <main className="security-page">
        <h1 className="text-2xl font-bold text-slate-900">Güvenlik</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          Yönetici hesapları ve erişim geçmişi
        </p>

        <div className="account-tools">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Şifre değiştir
            </h2>
            <ChangePasswordForm />
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-1 text-lg font-semibold text-slate-900">
              Yönetici ekle
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Her yönetici kendi hesabıyla giriş yapar.
            </p>
            <AddAdminForm />
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Yöneticiler
          </h2>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Kullanıcı</th>
                  <th className="px-4 py-2.5 font-medium">Son giriş</th>
                  <th className="px-4 py-2.5 font-medium">Oluşturulma</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <td data-label="Kullanıcı" className="px-4 py-2.5 font-medium text-slate-800">
                      {a.username}
                      {a.username === admin.username && (
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">
                          sen
                        </span>
                      )}
                    </td>
                    <td data-label="Son giriş" className="px-4 py-2.5 text-slate-500">
                      {fmt(a.last_login_at)}
                    </td>
                    <td data-label="Oluşturulma" className="px-4 py-2.5 text-slate-500">
                      {fmt(a.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Son giriş denemeleri
          </h2>
          {attemptsMissing ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <code>login_attempts</code> tablosu bulunamadı. Supabase SQL
              Editor&apos;de <code>supabase/login_attempts.sql</code> dosyasını
              çalıştır.
            </div>
          ) : attempts.length === 0 ? (
            <p className="text-sm text-slate-500">Henüz kayıt yok.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-2.5 font-medium">Sonuç</th>
                    <th className="px-4 py-2.5 font-medium">Kullanıcı</th>
                    <th className="px-4 py-2.5 font-medium">IP</th>
                    <th className="px-4 py-2.5 font-medium">Zaman</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr
                      key={a.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td data-label="Sonuç" className="px-4 py-2.5">
                        {a.success ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                            Başarılı
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                            Başarısız
                          </span>
                        )}
                      </td>
                      <td data-label="Kullanıcı" className="px-4 py-2.5 text-slate-700">
                        {a.username || "—"}
                      </td>
                      <td data-label="IP" className="px-4 py-2.5 font-mono text-xs text-slate-500">
                        {a.ip || "—"}
                      </td>
                      <td data-label="Zaman" className="whitespace-nowrap px-4 py-2.5 text-slate-500">
                        {fmt(a.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
