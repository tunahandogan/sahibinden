// Oturum jetonu: imzalı JWT (HS256, jose). Hem Node route'larda hem Edge middleware'de çalışır.
// Jeton httpOnly + Secure + SameSite=Strict cookie içinde taşınır; istemci JS'i okuyamaz.
import { SignJWT, jwtVerify } from "jose";
import { sessionSecret } from "@/lib/admin/env";

export const SESSION_COOKIE = "admin_session";
const ALG = "HS256";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 saat (saniye)

function key(): Uint8Array {
  return new TextEncoder().encode(sessionSecret());
}

export type AdminSession = { sub: string; username: string };

export async function createSessionToken(s: AdminSession): Promise<string> {
  return new SignJWT({ username: s.username })
    .setProtectedHeader({ alg: ALG, typ: "JWT" })
    .setSubject(s.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .setJti(crypto.randomUUID())
    .sign(key());
}

export async function verifySessionToken(
  token: string,
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: [ALG] });
    if (typeof payload.sub !== "string" || typeof payload.username !== "string") {
      return null;
    }
    return { sub: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
