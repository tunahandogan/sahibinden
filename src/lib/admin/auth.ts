// Sunucu bileşenlerinde geçerli admin oturumunu okur. Oturum yoksa null döner.
import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken, type AdminSession } from "./session";

export async function getCurrentAdmin(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
