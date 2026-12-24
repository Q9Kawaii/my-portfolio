"use client";

import { Download, FileText, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Award } from "@/lib/types";
import { SmartImage } from "./ui";

type Viewable = { src: string; type: "pdf" | "image" };

/** What opens full screen: the stored certificate file, else the thumbnail image. */
function viewable(a: Award): Viewable | null {
  if (a.file) return { src: a.file, type: a.fileType === "pdf" ? "pdf" : "image" };
  if (a.image) return { src: a.image, type: "image" };
  return null;
}

function downloadHref(src: string, title: string) {
  return src.startsWith("/api/cert/") ? `${src}?download=1&name=${encodeURIComponent(title)}` : src;
}

function Viewer({ award, onClose }: { award: Award; onClose: () => void }) {
  const v = viewable(award)!;
  const closeRef = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(v.type !== "pdf");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[6px] sm:p-8"
      onClick={onClose}
    >
    <div
      role="dialog"
      aria-modal="true"
      aria-label={award.title}
      onClick={(e) => e.stopPropagation()}
      className="flex h-[min(82vh,860px)] w-full max-w-4xl flex-col overflow-hidden border border-white/15 bg-neutral-900 shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 text-white">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{award.title}</p>
          <p className="truncate text-xs text-white/60">{award.issuer}</p>
        </div>
        <a
          href={downloadHref(v.src, award.title)}
          download
          className="inline-flex items-center gap-2 border border-white/30 px-3 py-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] hover:bg-white hover:text-black"
        >
          <Download size={14} aria-hidden /> Download
        </a>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="inline-flex h-9 w-9 items-center justify-center border border-white/30 hover:bg-white hover:text-black"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center gap-3 text-sm text-white/70">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
            Loading certificate…
          </div>
        )}
        {v.type === "pdf" ? (
          <iframe
            src={`${v.src}#navpanes=0&view=FitH`}
            title={award.title}
            onLoad={() => setLoaded(true)}
            className="h-full w-full border-0 bg-white"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={v.src}
            alt={award.imageAlt || award.title}
            className="mx-auto h-full w-full object-contain p-3"
          />
        )}
      </div>
    </div>
    </div>
  );
}

/** Warm the browser cache so the certificate is ready by the time the window opens. */
const warmed = new Set<string>();
function warm(a: Award) {
  const v = viewable(a);
  if (!v || warmed.has(v.src)) return;
  warmed.add(v.src);
  fetch(v.src).catch(() => {});
}

export default function AwardsList({ awards }: { awards: Award[] }) {
  const [open, setOpen] = useState<Award | null>(null);

  return (
    <>
      <ul className="flex flex-col gap-4">
        {awards.map((a) => {
          const canView = !!viewable(a);
          const body = (
            <>
              <div className="relative h-24 w-32 shrink-0 overflow-hidden border border-line-soft bg-bg sm:h-28 sm:w-40">
                {a.image ? (
                  <SmartImage
                    src={a.image}
                    alt=""
                    fill
                    sizes="160px"
                    className="object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-muted">
                    <FileText size={28} aria-hidden />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-muted">
                  {a.kind === "certification" ? "Certified" : "Awarded"}
                  {a.date && <> · {a.date}</>}
                </p>
                <h3 className="h3 mt-1 text-lg text-text">{a.title}</h3>
                <p className="mt-0.5 text-sm font-medium text-accent">{a.issuer}</p>
                {a.description && <p className="mt-2 text-sm leading-relaxed text-muted">{a.description}</p>}
                {canView && (
                  <span className="mt-3 inline-block font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-text underline decoration-accent underline-offset-4">
                    View certificate
                  </span>
                )}
              </div>
            </>
          );
          return (
            <li key={a.id}>
              {canView ? (
                <button
                  type="button"
                  onClick={() => setOpen(a)}
                  onPointerEnter={() => warm(a)}
                  onFocus={() => warm(a)}
                  onTouchStart={() => warm(a)}
                  aria-label={`View certificate: ${a.title}`}
                  className="group card card-hover flex w-full items-start gap-4 p-3 text-left sm:gap-5"
                >
                  {body}
                </button>
              ) : (
                <div className="card flex items-start gap-4 p-3 sm:gap-5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {open && <Viewer award={open} onClose={() => setOpen(null)} />}
    </>
  );
}
