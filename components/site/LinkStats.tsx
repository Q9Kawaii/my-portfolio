"use client";

import { useEffect, useState } from "react";

type Stats = { live: number; week: number; month: number; year: number; unique: number };

const ID_KEY = "yd-visitor";
const VIEWED_KEY = "yd-links-viewed";
const PING_MS = 45_000;

/** A random id that lives only in this browser. It holds no personal data. */
function visitorId() {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID(); // storage blocked: counts as a new visitor each load
  }
}

/** One small line of visit counts: people here now, last 7 days, this month, this year, unique visitors. */
export default function LinkStats({ className = "mt-4 justify-center", scope = "home" }: { className?: string; scope?: "home" | "notes" | "news" | "design" }) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const id = visitorId();
    let first = true;
    let live = true;
    let fresh = false; // the visit call's numbers beat the quick first fetch, whichever arrives last
    const show = (s: Stats | null | undefined, isFresh = false) => {
      if (!live || !s || (fresh && !isFresh)) return;
      if (isFresh) fresh = true;
      setStats(s);
    };
    // Show numbers straight away; the visit call below returns fresher ones that include this visitor.
    fetch(`/api/links/stats?scope=${scope}`)
      .then((r) => (r.ok ? (r.json() as Promise<Stats>) : null))
      .then((d) => show(d))
      .catch(() => {});
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      let view = false;
      if (first) {
        try {
          view = !sessionStorage.getItem(`${VIEWED_KEY}-${scope}`); // one view per browser session
          if (view) sessionStorage.setItem(`${VIEWED_KEY}-${scope}`, "1");
        } catch {
          view = true;
        }
        first = false;
      }
      fetch("/api/links/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, view, scope }),
        keepalive: true,
        cache: "no-store",
      })
        .then((r) => (r.ok ? (r.json() as Promise<{ stats?: Stats | null }>) : null))
        .then((d) => show(d?.stats, true))
        .catch(() => {});
    };
    ping();
    const timer = setInterval(ping, PING_MS);
    document.addEventListener("visibilitychange", ping); // coming back to the tab counts as live again at once
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, [scope]);

  const n = (v?: number) => (stats && v !== undefined ? v.toLocaleString("en-IN") : "–");
  const items: [string, string][] = [
    [n(stats?.week), "7 days"],
    [n(stats?.month), "month"],
    [n(stats?.year), "year"],
    [n(stats?.unique), "unique"],
  ];

  return (
    <p
      aria-label="Visit counts"
      className={`${className} flex min-h-4 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted/80`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
        <b className="font-medium text-text">{n(stats?.live)}</b> live
      </span>
      {items.map(([value, label]) => (
        <span key={label}>
          <b className="font-medium text-text">{value}</b> {label}
        </span>
      ))}
    </p>
  );
}
