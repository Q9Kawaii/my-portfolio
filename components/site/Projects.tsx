"use client";
import { ArrowRight, ArrowUpRight, FileText, Github, Lock, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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


/** Slide-in overview panel. Lives outside the shifted content so `fixed` stays relative to the viewport. */
function OverviewPanel({ p, onClose }: { p: Project | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const open = !!p;

  // Focus the close button when a project opens (and when switching projects).
  useEffect(() => {
    if (p) closeRef.current?.focus({ preventScroll: true });
  }, [p]);

  // Esc or a click outside the panel closes it. Clicks on another Overview button just switch projects.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || panelRef.current?.contains(t) || t.closest("[data-overview-trigger]")) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, onClose]);

  const body = (p?.overviewBody?.trim() || p?.description || "").split(/\n\s*\n/).filter(Boolean);
  const shots = [p?.image, ...(p?.gallery ?? [])].filter((x): x is string => !!x);

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-label={p ? `${p.title} overview` : "Project overview"}
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-y-0 right-0 z-[60] flex w-full flex-col border-l-2 border-line bg-bg shadow-[var(--shadow-hard)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none sm:w-[min(640px,92vw)] lg:w-[min(680px,48vw)] ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-accent">Project overview</span>
        <button ref={closeRef} type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close overview">
          <X size={14} aria-hidden /> Close
        </button>
      </div>
      {p && (
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7">
          <div>
            <Meta p={p} />
            <h3 className="h2 mt-2 text-4xl text-text">{p.title}</h3>
            <p className="mt-3 text-lg leading-relaxed text-text/85">{p.summary}</p>
          </div>
          <TechList tech={p.tech} max={20} />
          {shots.map((src, i) => (
            <div key={src + i} className="relative aspect-[16/10] w-full overflow-hidden border border-line bg-surface-2">
              <SmartImage src={src} alt={`${p.title} screenshot ${i + 1}`} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover object-top" />
            </div>
          ))}
          <div className="space-y-4 leading-relaxed text-text/90">
            {body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <Links p={{ ...p, overview: false }} />
        </div>
      )}
    </aside>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState<Project | null>(null);
  // Remember which Overview button opened the panel so focus goes back to it on close.
  const triggerRef = useRef<HTMLElement | null>(null);
  // On wide screens the cards slide to the left edge and shrink to fit beside the panel.
  // Measured at open time so nothing is cut off whatever the screen width.
  const shiftRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState<React.CSSProperties | undefined>(undefined);
  const open = useCallback((p: Project) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    // Measure the untransformed wrapper, so switching projects while open gives the same result.
    const el = shiftRef.current?.parentElement;
    if (el && window.matchMedia("(min-width: 1024px)").matches) {
      const r = el.getBoundingClientRect();
      const panel = Math.min(680, window.innerWidth * 0.48);
      const gutter = 24;
      const scale = Math.min(1, (window.innerWidth - panel - gutter * 2) / r.width);
      setShift({
        transform: `translateX(${gutter - r.left}px) scale(${scale})`,
        // Pivot at the middle of the screen so what you were looking at stays in view.
        transformOrigin: `0 ${window.innerHeight / 2 - r.top}px`,
        opacity: 0.7,
      });
    }
    setActive(p);
  }, []);
  const close = useCallback(() => {
    setActive(null);
    setShift(undefined);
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
      <div>
      <div
        ref={shiftRef}
        style={shift}
        className="transition-[transform,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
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
      </div>
      <OverviewPanel p={active} onClose={close} />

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
