"use client";

import { useEffect, useState } from "react";

/** "Pay in USD with PayPal" button. Shown only to visitors outside India; renders nothing until the country is known. */
export default function PayPalPay({ url, usd, className = "" }: { url: string; usd: number; className?: string }) {
  const [abroad, setAbroad] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/country", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ country: string }>) : null))
      .then((d) => live && d && setAbroad(d.country !== "" && d.country !== "IN"))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!abroad || !url) return null;
  return (
    <a href={url} className={`btn btn-sm btn-ghost w-full ${className}`}>
      Pay ${usd} with PayPal
    </a>
  );
}
