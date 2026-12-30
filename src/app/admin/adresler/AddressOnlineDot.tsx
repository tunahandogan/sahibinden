"use client";

import { useEffect, useState } from "react";

// Tüm satırlar tek bir yoklamayı paylaşır (satır başına ayrı istek atmaz).
let onlineSet = new Set<string>();
const subscribers = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

async function poll() {
  if (document.hidden) return;
  try {
    const res = await fetch("/api/admin/online-sessions", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = (await res.json()) as { ids?: string[] };
    onlineSet = new Set(data.ids ?? []);
    subscribers.forEach((fn) => fn());
  } catch {
    /* yoksay */
  }
}

function ensurePolling() {
  if (timer) return;
  poll();
  timer = setInterval(poll, 8000);
}

export function AddressOnlineDot({
  sessionId,
  initialOnline,
}: {
  sessionId: string;
  initialOnline: boolean;
}) {
  const [online, setOnline] = useState(initialOnline);

  useEffect(() => {
    const update = () =>
      setOnline(sessionId !== "" && onlineSet.has(sessionId));
    subscribers.add(update);
    ensurePolling();
    return () => {
      subscribers.delete(update);
      if (subscribers.size === 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
  }, [sessionId]);

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          online
            ? "animate-pulse bg-emerald-500 ring-2 ring-emerald-200"
            : "bg-slate-300"
        }`}
      />
      <span
        className={`text-xs ${online ? "text-emerald-600" : "text-slate-400"}`}
      >
        {online ? "Çevrimiçi" : "Çevrimdışı"}
      </span>
    </span>
  );
}
