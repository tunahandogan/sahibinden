"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

/** Sentezlenmiş neşeli "pika-pi" jingle (telifli ses dosyası kullanmadan). */
function synth() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes: [number, number][] = [
    [880, 0],
    [660, 0.11],
    [1046, 0.22],
  ];
  for (const [freq, t] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const s = now + t;
    gain.gain.setValueAtTime(0.0001, s);
    gain.gain.linearRampToValueAtTime(0.25, s + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.14);
    osc.start(s);
    osc.stop(s + 0.15);
  }
}

function playSound() {
  // Önce kendi dosyan (public/sounds/new-address.mp3); yoksa sentez jingle.
  try {
    const audio = new Audio("/sounds/new-address.mp3");
    let fellBack = false;
    const fallback = () => {
      if (fellBack) return;
      fellBack = true;
      synth();
    };
    audio.addEventListener("error", fallback);
    audio.play().catch(fallback);
  } catch {
    synth();
  }
}

export function AddressNotifier() {
  const last = useRef<number | null>(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    // İlk kullanıcı etkileşiminde ses motorunu aç (otomatik oynatma engeli).
    const unlock = () => getCtx();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    let alive = true;
    let pending = false;
    let dismiss: ReturnType<typeof setTimeout> | undefined;
    async function poll() {
      if (pending) return;
      pending = true;
      try {
        const res = await fetch("/api/admin/addresses/count", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { count?: number };
        if (!alive || typeof data.count !== "number" || !Number.isSafeInteger(data.count) || data.count < 0) return;
        const c = data.count;
        if (last.current === null) {
          last.current = c; // ilk okuma: temel değer, ses yok
        } else if (c > last.current) {
          last.current = c;
          setToast(true);
          clearTimeout(dismiss);
          dismiss = setTimeout(() => setToast(false), 6000);
          playSound();
        } else {
          last.current = c;
        }
      } catch {
        /* yoksay */
      } finally {
        pending = false;
      }
    }
    poll();
    const iv = setInterval(poll, 10000);
    return () => {
      alive = false;
      clearTimeout(dismiss);
      clearInterval(iv);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  if (!toast) return null;
  return (
    <Link
      href="/admin/adresler"
      aria-live="polite"
      onClick={() => setToast(false)}
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-lg transition hover:shadow-xl"
    >
      <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-lg">
        📬
      </span>
      <span>
        <span className="block text-sm font-semibold text-slate-900">
          Yeni adres gönderimi
        </span>
        <span className="block text-xs text-slate-500">
          Görüntülemek için tıkla
        </span>
      </span>
    </Link>
  );
}
