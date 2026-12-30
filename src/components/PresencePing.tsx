"use client";

import { useEffect } from "react";

/**
 * Anonim ziyaretçi kalp atışı. Her ~20sn'de bir /api/presence/ping çağırır;
 * admin paneldeki online sayaç bunları sayar. /admin yollarını saymaz.
 */
export function PresencePing() {
  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;

    let sid = sessionStorage.getItem("shb_sid");
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem("shb_sid", sid);
    }

    const ping = () => {
      fetch("/api/presence/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, path: location.pathname }),
        keepalive: true,
      }).catch(() => {});
    };

    ping();
    const iv = setInterval(ping, 20000);
    const onVis = () => {
      if (document.visibilityState === "visible") ping();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(iv);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return null;
}
