"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEMOS } from "@/lib/demos";
import { LAB_EXHIBITS } from "@/lib/lab/exhibits";
import { WRAP } from "./ui";

const SITE = "https://www.yashdingar.in";

/** Readable names for each URL segment. Unknown segments are not shown. */
const LABELS: Record<string, string> = {
  "/lab": "Security lab",
  "/services": "Services",
  "/demos": "Client demos",
  "/notes": "Study notes",
  "/services/terms": "Terms",
  "/services/privacy": "Privacy",
  "/services/refund": "Refunds",
  "/services/delivery": "Delivery",
  "/services/contact": "Contact",
  ...Object.fromEntries(LAB_EXHIBITS.map((e) => [`/lab/${e.slug}`, e.title])),
  ...Object.fromEntries(DEMOS.map((d) => [`/demos/${d.slug}`, `${d.kind} demo`])),
};

/** Trail for the current URL, e.g. Home › Security lab › Login token inspector. */
export function useTrail() {
  const path = usePathname() ?? "/";
  const parts = path.split("/").filter(Boolean);
  const trail = [{ name: "Home", href: "/" }];
  parts.forEach((_, i) => {
    const href = "/" + parts.slice(0, i + 1).join("/");
    if (LABELS[href]) trail.push({ name: LABELS[href], href });
  });
  // Pages without a name of their own (e.g. the thank-you page) get no trail.
  return path === "/" || LABELS[path] ? trail : [];
}

/** BreadcrumbList structured data for Google. Rendered on the server with the page. */
export function BreadcrumbJsonLd({ trail }: { trail: { name: string; href: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: SITE + (t.href === "/" ? "" : t.href),
    })),
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

/** Visible breadcrumb trail plus its structured data. Hidden on pages with only "Home". */
export default function Breadcrumbs({ className = "" }: { className?: string }) {
  const trail = useTrail();
  if (trail.length < 2) return null;
  return (
    <>
      <nav aria-label="Breadcrumb" className={`${WRAP} pt-5 ${className}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">
          {trail.map((t, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={t.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-text">
                    {t.name}
                  </span>
                ) : (
                  <Link href={t.href} className="link-draw py-1 hover:text-text">
                    {t.name}
                  </Link>
                )}
                {!last && <span aria-hidden className="text-line">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
      <BreadcrumbJsonLd trail={trail} />
    </>
  );
}

/** Structured data only, for pages with their own branded header (the demos). */
export function BreadcrumbData() {
  const trail = useTrail();
  return trail.length > 1 ? <BreadcrumbJsonLd trail={trail} /> : null;
}
