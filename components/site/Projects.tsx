"use client";
import { ArrowRight, ArrowUpRight, FileText, Github, Lock, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/lib/types";
import { Section, SmartImage, Tag, exhibit } from "./ui";

/** Screenshot mounted like evidence: a mono tab with the exhibit letter, a thin ink border. */
function Shot({ p, n, priority, sizes }: { p: Project; n: number; priority: boolean; sizes: string }) {
  return (
    <div className="relative">
      <span className="absolute -top-3 left-4 z-10 border border-line bg-bg px-2 py-0.5 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-accent">
        Exhibit {exhibit(n)}
      </span>
      <div className="relative aspect-[16/10] w-full overflow-hidden border border-line bg-surface-2 shadow-[var(--shadow-hard)]">
        <SmartImage
          src={p.image}
          alt={p.imageAlt || `${p.title} screenshot`}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
      </div>
    </div>
  );
}

function Meta({ p }: { p: Project }) {
  const bits = [p.context, p.year].filter(Boolean);
  if (!bits.length) return null;
  return <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">{bits.join(" · ")}</p>;
}

type Open = (p: Project) => void;

function Links({ p, onOverview }: { p: Project; onOverview?: Open }) {
  if (!p.liveUrl && !p.repoUrl && !p.isPrivate && !p.overview) return null;
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {p.overview && onOverview && (
        <button type="button" data-overview-trigger onClick={() => onOverview(p)} className="btn btn-primary btn-sm">
          <FileText size={14} aria-hidden /> Overview
          <span className="sr-only">: {p.title}</span>
        </button>
      )}
      {p.liveUrl && (
        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
          Visit live site <ArrowUpRight size={14} aria-hidden />
          <span className="sr-only">: {p.title}</span>
        </a>
      )}
      {p.repoUrl && (
        <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          <Github size={14} aria-hidden /> Read the code
          <span className="sr-only">: {p.title}</span>
        </a>
      )}
      {p.isPrivate && !p.repoUrl && (
        <span className="stamp text-[0.64rem]" style={{ color: "var(--muted)" }}>
          <Lock size={12} aria-hidden /> Code classified
        </span>
      )}
    </div>
  );
}

function TechList({ tech, max = 6 }: { tech: string[]; max?: number }) {
  if (!tech.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
      {tech.slice(0, max).map((t) => (
        <li key={t}>
          <Tag>{t}</Tag>
        </li>
      ))}
    </ul>
  );
}

/** Large alternating row for the lead exhibits. */
function FeatureRow({ p, n, flip, onOverview }: { p: Project; n: number; flip: boolean; onOverview: Open }) {
  return (
    <article aria-labelledby={`p-${p.id}`} className="group grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      {p.image && (
        <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <Shot p={p} n={n} priority={n === 0} sizes="(min-width: 1024px) 660px, 100vw" />
        </div>
      )}
      <div className={p.image ? "lg:col-span-5" : "lg:col-span-12"}>
        <Meta p={p} />
        <h3 id={`p-${p.id}`} className="h2 mt-3 text-[2.6rem] text-text sm:text-[3.4rem]">
          {p.title}
        </h3>
        <p className="mt-5 text-lg leading-relaxed text-text/85">{p.summary}</p>
        {p.description && <p className="mt-3 line-clamp-4 leading-relaxed text-muted max-lg:hidden">{p.description}</p>}
        <div className="mt-6">
          <TechList tech={p.tech} />
        </div>
        <div className="mt-7">
          <Links p={p} onOverview={onOverview} />
        </div>
      </div>
    </article>
  );
}

function Card({ p, n, onOverview }: { p: Project; n: number; onOverview: Open }) {
  return (
    <article aria-labelledby={`p-${p.id}`} className="group card card-hover flex h-full flex-col p-4 pt-6">
      {p.image && <Shot p={p} n={n} priority={false} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" />}
      <div className="flex flex-1 flex-col pt-6">
        <Meta p={p} />
        <h3 id={`p-${p.id}`} className="h3 mt-2 text-2xl text-text">
          {p.title}
        </h3>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{p.summary}</p>
        <div className="mt-5">
          <TechList tech={p.tech} max={4} />
        </div>
        <div className="mt-auto pt-6">
          <Links p={p} onOverview={onOverview} />
        </div>
      </div>
    </article>
  );
}


/** Screenshot at its natural shape; click to see it full size. */
function ZoomImage({ src, alt, onZoom }: { src: string; alt: string; onZoom: (s: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onZoom(src)}
      className="group relative block w-full cursor-zoom-in overflow-hidden border border-line bg-surface-2"
      aria-label={`Enlarge: ${alt}`}
    >
      <SmartImage
        src={src}
        alt={alt}
        width={1200}
        height={750}
        sizes="(min-width: 1024px) 360px, 100vw"
        className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </button>
  );
}

/** Images floated to one side so the text beside them wraps around (stacked full width on phones). */
function Shots({ srcs, alt, side, onZoom }: { srcs: string[]; alt: string; side: "left" | "right"; onZoom: (s: string) => void }) {
  return (
    <div
      className={`mb-4 space-y-3 sm:mb-3 sm:w-[48%] ${side === "right" ? "sm:float-right sm:ml-6" : "sm:float-left sm:mr-6"}`}
    >
      {srcs.map((src, i) => (
        <ZoomImage key={src + i} src={src} alt={srcs.length > 1 ? `${alt} (${i + 1})` : alt} onZoom={onZoom} />
      ))}
    </div>
  );
}

/**
 * Project overview as a big card on the page. On wide screens it sits beside the (shrunken)
 * project cards and stays in view while scrolling the list; on phones it floats over the page.
 * It grows in from slightly smaller instead of sliding in.
 */
function OverviewCard({
  p,
  open,
  onClose,
  column,
}: {
  p: Project | null;
  open: boolean;
  onClose: () => void;
  column?: React.CSSProperties;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // Full-size image preview; mirrored in a ref so the Esc handler sees the latest value.
  const [zoom, setZoomState] = useState<string | null>(null);
  const zoomRef = useRef<string | null>(null);
  const setZoom = useCallback((v: string | null) => {
    zoomRef.current = v;
    setZoomState(v);
  }, []);

  // Closing the overview also drops any open image preview.
  const closeAll = useCallback(() => {
    setZoom(null);
    onClose();
  }, [onClose, setZoom]);

  // Focus the close button when a project opens (and when switching projects).
  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
  }, [open, p]);

  // Esc or a click outside the card closes it. Clicks on another Overview button just switch projects.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Esc closes an open image preview first, then the overview.
      if (zoomRef.current) setZoom(null);
      else closeAll();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || cardRef.current?.contains(t) || t.closest("[data-overview-trigger],[data-overview-lightbox]")) return;
      closeAll();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, closeAll, setZoom]);

  const paras = (t?: string) => (t ?? "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const intro = paras(p?.overviewBody?.trim() || p?.description);
  const sections = (p?.overviewSections ?? []).filter((x) => x.title?.trim() || x.body?.trim() || x.images?.some(Boolean));
  const stats = (p?.overviewStats ?? []).filter((x) => x.value?.trim());
  const gallery = (p?.gallery ?? []).filter(Boolean);

  return (
    <div style={column} className="pointer-events-none lg:absolute lg:inset-y-0">
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-label={p ? `${p.title} overview` : "Project overview"}
        aria-hidden={!open}
        inert={!open}
        className={`card fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] top-[4.75rem] z-[60] flex flex-col overflow-hidden shadow-[var(--shadow-lg)] transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none lg:sticky lg:inset-x-auto lg:bottom-auto lg:top-[5.5rem] lg:z-10 lg:max-h-[calc(100vh-7rem)] ${
          open ? "pointer-events-auto translate-y-0 scale-100 opacity-100 lg:delay-100" : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-accent">Project overview</span>
          <button ref={closeRef} type="button" onClick={closeAll} className="btn btn-ghost btn-sm" aria-label="Close overview">
            <X size={14} aria-hidden /> Close
          </button>
        </div>
        {p && (
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">
            <Meta p={p} />
            <h3 className="h2 mt-2 text-4xl text-text">{p.title}</h3>
            <p className="mt-3 text-lg leading-relaxed text-text/85">{p.summary}</p>

            {/* Intro: text on the left wrapping around the main screenshot on the right. */}
            <div className="mt-6 flow-root">
              {p.image && (
                <Shots srcs={[p.image]} alt={p.title} side="right" onZoom={setZoom} />
              )}
              <div className="space-y-4 leading-relaxed text-text/90">
                {intro.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            {stats.length > 0 && (
              <dl className="mt-6 flex flex-wrap gap-px border border-line bg-line">
                {stats.map((st, i) => (
                  <div key={i} className="min-w-0 flex-1 basis-[8rem] bg-surface px-4 py-3">
                    <dd className="display text-3xl text-accent">{st.value}</dd>
                    <dt className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">{st.label}</dt>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-6">
              <TechList tech={p.tech} max={20} />
            </div>

            {/* Feature sections: images alternate right / left, text wraps around them. */}
            {sections.map((sec, i) => (
              <section key={i} className="mt-10 flow-root border-t border-line pt-8">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center bg-ink font-mono text-sm font-semibold text-on-ink">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {sec.title && <h4 className="h3 text-2xl text-text">{sec.title}</h4>}
                </div>
                {sec.images?.some(Boolean) && (
                  <Shots srcs={sec.images.filter(Boolean)} alt={sec.title || p.title} side={i % 2 === 0 ? "right" : "left"} onZoom={setZoom} />
                )}
                <div className="space-y-4 leading-relaxed text-text/90">
                  {paras(sec.body).map((para, j) => (
                    <p key={j}>{para}</p>
                  ))}
                </div>
              </section>
            ))}

            {gallery.length > 0 && (
              <div className="mt-10 border-t border-line pt-8">
                <p className="mono-label">More screenshots</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {gallery.map((src, i) => (
                    <ZoomImage key={src + i} src={src} alt={`${p.title} screenshot ${i + 1}`} onZoom={setZoom} />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 border-t border-line pt-6">
              <Links p={{ ...p, overview: false }} />
            </div>
          </div>
        )}
      </div>
      {open &&
        zoom &&
        createPortal(
          <div
            data-overview-lightbox
            role="dialog"
            aria-label="Image preview"
            onClick={() => setZoom(null)}
            className="pointer-events-auto fixed inset-0 z-[90] flex cursor-zoom-out items-center justify-center bg-black/85 p-4 sm:p-10"
          >
            <SmartImage src={zoom} alt="" width={1600} height={1000} sizes="100vw" className="max-h-full w-auto max-w-full object-contain" />
            <button type="button" onClick={() => setZoom(null)} className="btn btn-ghost btn-sm absolute right-4 top-4 border-white text-white" aria-label="Close image">
              <X size={14} aria-hidden /> Close
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState<Project | null>(null);
  // Keeps the last project rendered while the card animates closed.
  const [shown, setShown] = useState<Project | null>(null);
  // Remember which Overview button opened the card so focus goes back to it on close.
  const triggerRef = useRef<HTMLElement | null>(null);
  // Wide screens: the project cards slide to the left edge and shrink; the big card takes the rest.
  // Measured at open time from the untransformed wrapper, so it fits any screen width.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ shift: React.CSSProperties; column: React.CSSProperties } | null>(null);
  const open = useCallback((p: Project) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    const el = wrapRef.current;
    if (el && window.matchMedia("(min-width: 1024px)").matches) {
      const r = el.getBoundingClientRect();
      const gutter = 24;
      const usable = window.innerWidth - gutter * 2;
      const cardW = Math.min(760, Math.round(usable * 0.55));
      const leftW = usable - cardW - gutter;
      const scale = Math.min(1, leftW / r.width);
      setLayout({
        shift: {
          transform: `translateX(${gutter - r.left}px) scale(${scale})`,
          // Pivot at the middle of the screen so what you were looking at stays in view.
          transformOrigin: `0 ${window.innerHeight / 2 - r.top}px`,
        },
        column: { left: gutter + leftW + gutter - r.left, width: cardW },
      });
    }
    setShown(p);
    setActive(p);
  }, []);
  const close = useCallback(() => {
    setActive(null);
    setLayout(null);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);
  const visible = projects.filter((p) => !p.hidden);
  if (!visible.length) return null;

  // Featured first; if nothing is featured, start with the first three.
  const featured = visible.filter((p) => p.featured);
  const initial = featured.length ? featured : visible.slice(0, 3);
  const rest = visible.filter((p) => !initial.includes(p));
  const ordered = [...initial, ...rest];
  const lead = ordered.slice(0, 2);
  const grid = (showAll ? ordered : initial).slice(2);

  return (
    <Section
      id="projects"
      index="02"
      eyebrow="Evidence"
      title="The exhibits"
      intro="Products I have designed and built end to end, from access control to deployment."
      tinted
    >
      <div ref={wrapRef} className="relative">
      <div
        style={layout?.shift}
        className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
      >
      <div className="space-y-24 md:space-y-32">
        {lead.map((p, i) => (
          <FeatureRow key={p.id} p={p} n={i} flip={i % 2 === 1} onOverview={open} />
        ))}
      </div>

      {grid.length > 0 && (
        <ul className="mt-24 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-32 lg:grid-cols-3">
          {grid.map((p, i) => (
            <li key={p.id}>
              <Card p={p} n={i + 2} onOverview={open} />
            </li>
          ))}
        </ul>
      )}

      {rest.length > 0 && (
        <div className="mt-14 flex justify-center">
          <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="btn btn-ghost">
            {showAll ? "Show fewer exhibits" : `Show ${rest.length} more exhibits`}
          </button>
        </div>
      )}

      </div>
      <OverviewCard p={shown} open={!!active} onClose={close} column={layout?.column} />
      </div>

      <Link
        href="/lab"
        className="group mt-20 flex flex-col gap-4 border border-line bg-bg p-6 transition-colors hover:border-accent sm:flex-row sm:items-center sm:justify-between md:mt-24 md:p-8"
      >
        <span className="flex items-start gap-5">
          <ShieldCheck size={28} className="mt-1 shrink-0 text-accent" aria-hidden />
          <span>
            <span className="mono-label">Security lab</span>
            <span className="h3 mt-1 block text-2xl text-text sm:text-3xl">Evidence you can run</span>
            <span className="mt-2 block max-w-[56ch] leading-relaxed text-muted">
              Five interactive demos: check your site&apos;s security headers, test a password against known breaches, and watch
              SQL injection and XSS fail against fixed code.
            </span>
          </span>
        </span>
        <span className="btn btn-primary btn-sm shrink-0 self-start sm:self-center">
          Open the lab <ArrowRight size={14} aria-hidden />
        </span>
      </Link>
    </Section>
  );
}
