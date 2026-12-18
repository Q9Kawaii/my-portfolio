import { ArrowUpRight, Briefcase, Gamepad2, Github, Instagram, Linkedin, ShieldCheck, Twitter, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import LinkStats from "@/components/site/LinkStats";
import ThemeToggle from "@/components/ThemeToggle";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Links",
  description: "All of Yash Dingar's links in one place: portfolio, freelance services, GitHub, LinkedIn, Instagram and X.",
  alternates: { canonical: "/links" },
};

// Rebuilt at most every 10 minutes, and immediately when the admin saves (see /api/revalidate).
export const revalidate = 600;

/** Other things I've built, listed in the footer. */
const OTHER_PRODUCTS = [
  {
    label: "Steam Game Recommender",
    href: "https://steam.yashdingar.in/",
    note: "The best Steam sale picks for your taste",
    Icon: Gamepad2,
  },
];

type Item = { label: string; href: string; Icon: LucideIcon; external?: boolean; note?: string };

export default async function LinksPage() {
  const { settings: s } = await getContent();

  const items: Item[] = [
    { label: "Portfolio", href: "/", Icon: Briefcase, note: "Projects, experience and awards" },
    { label: "Freelance services", href: "/services", Icon: ShieldCheck, note: "Websites, apps and security check-ups" },
    ...[
      { label: "Instagram", href: s.socials.instagram, Icon: Instagram },
      { label: "LinkedIn", href: s.socials.linkedin, Icon: Linkedin },
      { label: "X (Twitter)", href: s.socials.x, Icon: Twitter },
      { label: "GitHub", href: s.socials.github, Icon: Github },
    ]
      .filter((i) => i.href)
      .map((i) => ({ ...i, external: true })),
  ];

  return (
    <main id="main" className="relative grid min-h-dvh place-items-center px-5 py-16">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm text-center">
        <Image
          src={s.avatar || "/images/stock/profilepic.jpg"}
          alt={s.name}
          width={96}
          height={96}
          priority
          className="mx-auto size-24 rounded-full border border-line object-cover"
        />
        <h1 className="h2 mt-5 text-4xl text-text">{s.name}</h1>
        <p className="mono-label mt-2">Developer · Security · Builder</p>

        <ul className="mt-8 space-y-3 text-left">
          {items.map(({ label, href, Icon, external, note }) => (
            <li key={label}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="card card-hover group flex min-h-14 items-center gap-4 px-4 py-3"
              >
                <Icon size={20} aria-hidden className="shrink-0 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-text">{label}</span>
                  {note && <span className="block text-sm text-muted">{note}</span>}
                </span>
                <ArrowUpRight size={16} aria-hidden className="shrink-0 text-muted transition-colors group-hover:text-accent" />
              </a>
            </li>
          ))}
        </ul>

        <footer className="mt-12 border-t border-line pt-6 text-left">
          <h2 className="mono-label">Other products</h2>
          <ul className="mt-4 space-y-3">
            {OTHER_PRODUCTS.map(({ label, href, note, Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card card-hover group flex min-h-14 items-center gap-4 px-4 py-3"
                >
                  <Icon size={20} aria-hidden className="shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-text">{label}</span>
                    <span className="block text-sm text-muted">{note}</span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden className="shrink-0 text-muted transition-colors group-hover:text-accent" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">
            © {new Date().getFullYear()} {s.name}
          </p>
          <LinkStats />
        </footer>
      </div>
    </main>
  );
}
