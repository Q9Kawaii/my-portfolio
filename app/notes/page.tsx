import { Download, FileText } from "lucide-react";
import type { Metadata } from "next";
import LinkStats from "@/components/site/LinkStats";
import { WRAP } from "@/components/site/ui";
import { formatSize } from "@/lib/notes";
import { getPublicNotes } from "@/lib/notes-server";

export const metadata: Metadata = {
  title: "Study Notes",
  description:
    "Yash Dingar's own study notes on cyber security and cloud, as free PDFs. A bit unstructured and not complete, but original: this is how he actually studied.",
  alternates: { canonical: "/notes" },
};

// Rebuilt at most every 10 minutes, and immediately when a note is added or changed in the admin panel.
export const revalidate = 600;

export default async function NotesPage() {
  const groups = await getPublicNotes();
  const total = groups.reduce((n, g) => n + g.notes.length, 0);

  return (
    <>
      <section className={`${WRAP} pb-8 pt-14 md:pt-20`}>
        <div className="flex items-center gap-4">
          <p className="label shrink-0">Study notes</p>
          <span aria-hidden className="h-px flex-1 bg-line" />
        </div>
        <h1 className="display mt-7 text-[3.4rem] text-text sm:text-7xl lg:text-[6.5rem]">How I study</h1>
        <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-muted">
          These are the notes I make while learning. They&apos;re a bit incomplete and a bit unstructured, but they&apos;re
          original and this is exactly how I studied. Use them as a reference, free to read and download.
        </p>
        {groups.length > 1 && (
          <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
            {groups.map((g) => (
              <a key={g.category.id} href={`#cat-${g.category.id}`} className="tag px-3 py-1.5 hover:border-accent hover:text-accent">
                {g.category.name} <span className="text-muted">· {g.notes.length}</span>
              </a>
            ))}
          </nav>
        )}
      </section>

      <section aria-label="Notes" className={`${WRAP} pb-16`}>
        {total === 0 ? (
          <p className="border-y border-line py-12 text-muted">Notes are on their way. Check back soon.</p>
        ) : (
          groups.map((g) => (
            <div key={g.category.id} id={`cat-${g.category.id}`} className="mt-10 scroll-mt-8 first:mt-0">
              <h2 className="mono-label flex items-center gap-4">
                <span className="shrink-0 text-text">{g.category.name}</span>
                <span aria-hidden className="h-px flex-1 bg-line" />
                <span className="shrink-0">{g.notes.length} PDF{g.notes.length === 1 ? "" : "s"}</span>
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.notes.map((n) => {
                  const meta = [n.pages ? `${n.pages} pages` : "", formatSize(n.size)].filter(Boolean).join(" · ");
                  return (
                    <li key={n.id} className="card flex flex-col p-5">
                      <FileText size={20} className="text-accent" aria-hidden />
                      <h3 className="mt-3 text-base font-semibold leading-snug text-text">{n.title}</h3>
                      {meta && <p className="mono-label mt-1">{meta}</p>}
                      {n.description && <p className="mt-2 text-sm leading-relaxed text-muted">{n.description}</p>}
                      <div className="mt-auto flex flex-wrap gap-2 pt-5">
                        <a href={n.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                          Read
                        </a>
                        <a href={n.url} download className="btn btn-ghost btn-sm">
                          <Download size={14} aria-hidden /> Download
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
        <LinkStats className="mt-14 justify-center" />
      </section>
    </>
  );
}
