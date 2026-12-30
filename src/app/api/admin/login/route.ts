import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAdminSupabase } from "@/lib/supabase/admin";
import {
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/admin/session";
import { ipThrottle, ipThrottleReset } from "@/lib/admin/rate-limit";
import { logLoginAttempt } from "@/lib/db/loginAttempts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Kullanıcı bulunamadığında da karşılaştırma yapılır (timing + enumeration engeli).
const DUMMY_HASH =
  "$2a$12$DJ0mK769maDsH5ONIoRnAuRd.rwyio5TcfeFhgHwhhh/f2AwT7Ooy";
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

function clientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") || "local";
}

const noStore = { "Cache-Control": "no-store" } as const;

function genericAuthError(status = 401) {
  return NextResponse.json(
    { ok: false, error: "Kullanıcı adı veya şifre hatalı." },
    { status, headers: noStore },
  );
}

export async function POST(req: NextRequest) {
  // CSRF savunması: Origin aynı kaynak değilse reddet (SameSite=Strict'e ek katman).
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) {
        return NextResponse.json(
          { ok: false, error: "Geçersiz istek." },
          { status: 403, headers: noStore },
        );
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: "Geçersiz istek." },
        { status: 403, headers: noStore },
      );
    }
  }

  const ip = clientIp(req);
  const throttle = ipThrottle(ip);
  if (!throttle.ok) {
    return NextResponse.json(
      { ok: false, error: "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin." },
      {
        status: 429,
        headers: { ...noStore, "Retry-After": String(throttle.retryAfter) },
      },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return genericAuthError(400);
  }
  const rec = (body ?? {}) as Record<string, unknown>;
  const username = typeof rec.username === "string" ? rec.username.trim() : "";
  const password = typeof rec.password === "string" ? rec.password : "";
  if (!username || !password || username.length > 64 || password.length > 200) {
    return genericAuthError(400);
  }

  let supa;
  try {
    supa = getAdminSupabase();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Sunucu yapılandırması eksik." },
      { status: 500, headers: noStore },
    );
  }

  const { data: user, error } = await supa
    .from("admin_users")
    .select("id, username, password_hash, failed_attempts, locked_until")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { ok: false, error: "Sunucu hatası." },
      { status: 500, headers: noStore },
    );
  }

  // Hesap geçici kilitli mi?
  if (user?.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    await bcrypt.compare(password, DUMMY_HASH); // sabit zaman
    return NextResponse.json(
      { ok: false, error: "Hesap geçici olarak kilitli. Lütfen sonra tekrar deneyin." },
      { status: 429, headers: noStore },
    );
  }

  const hash =
    user && typeof user.password_hash === "string"
      ? user.password_hash
      : DUMMY_HASH;
  const match = await bcrypt.compare(password, hash);

  if (!user || !match) {
    if (user) {
      const fails = (user.failed_attempts ?? 0) + 1;
      const patch: Record<string, unknown> = { failed_attempts: fails };
      if (fails >= MAX_FAILS) {
        patch.locked_until = new Date(
          Date.now() + LOCK_MINUTES * 60 * 1000,
        ).toISOString();
        patch.failed_attempts = 0;
      }
      await supa.from("admin_users").update(patch).eq("id", user.id);
    }
    await logLoginAttempt(username, ip, false);
    return genericAuthError(401);
  }

  // Başarılı giriş
  await supa
    .from("admin_users")
    .update({
      failed_attempts: 0,
      locked_until: null,
      last_login_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  ipThrottleReset(ip);
  await logLoginAttempt(user.username as string, ip, true);

  const token = await createSessionToken({
    sub: user.id as string,
    username: user.username as string,
  });
  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
}
