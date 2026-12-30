// Basit, süreç-içi IP kısıtlayıcı (brute-force'u yavaşlatır).
// Not: tek süreçte çalışır ve yeniden başlatınca sıfırlanır. Asıl/otoriter kilit
// DB tarafında (admin_users.locked_until) tutulur. Üretimde Redis'e taşınabilir.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function ipThrottle(
  ip: string,
  limit = 10,
  windowMs = 5 * 60 * 1000,
): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || b.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.count += 1;
  if (b.count > limit) {
    return { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}

export function ipThrottleReset(ip: string): void {
  buckets.delete(ip);
}
