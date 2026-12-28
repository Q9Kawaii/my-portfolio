import Link from "next/link";
import { MAIN_LINKS, PRODUCT_LINKS } from "@/lib/footer-links";
import type { SiteSettings } from "@/lib/types";
import { WRAP } from "./ui";
// import LinkStats from "./LinkStats"; // visit counts hidden for now

/** Quiet sign-off: one thin rule and a single mono line. */
export default function Footer({ s }: { s: SiteSettings; scope?: "home" | "notes" | "news" | "design" }) {
  return (
    <footer className="border-t border-line">
      {/* Phones: extra bottom room so the fixed tab bar never covers the last line. */}
      <div
        className={`${WRAP} flex flex-col items-start justify-between gap-3 pb-3 pt-8 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-center`}
      >
        <p>
          © {new Date().getFullYear()} {s.name} <span aria-hidden className="mx-1.5 text-line">/</span> End of file
        </p>
        <div className="-ml-2 flex items-center gap-2 sm:ml-0">
          {MAIN_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="link-draw px-2 py-2.5 hover:text-text">
              {l.label}
            </Link>
          ))}
          <a href="#top" className="link-draw px-2 py-2.5 hover:text-text">
            Back to top ↑
          </a>
        </div>
      </div>
      <nav aria-label="Products" className={`${WRAP} pb-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted`}>
        <p className="inline-block border-b border-text pb-0.5 font-semibold text-text">Products</p>
        <ul className="-ml-2 mt-1 flex flex-col">
          {PRODUCT_LINKS.map((l) => (
            <li key={l.href}>
              {l.external ? (
                <a href={l.href} className="link-draw inline-block px-2 py-2 hover:text-text">
                  {l.label}
                </a>
              ) : (
                <Link href={l.href} className="link-draw inline-block px-2 py-2 hover:text-text">
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className={`${WRAP} -mt-1 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-8`}>
        {/* Visit counts hidden for now. To bring them back, uncomment this and the import, and add `scope = "home"` to the props.
        <LinkStats className="justify-start" scope={scope} /> */}
      </div>
    </footer>
  );
}
