/**
 * The footer's links, in one place. The site footer (components/site/Footer.tsx) and the
 * embeddable footer other yashdingar.in apps load (app/footer.js/route.ts) both read this,
 * so a change here updates every site.
 */
export const SITE_URL = "https://www.yashdingar.in";

export const UNIDRIVE_URL = "https://unidrive.yashdingar.in/";
export const SPEED_COMBINE_URL = "https://speedcombine.yashdingar.in/";

export const GAMES_URL = "https://games.yashdingar.in";

export type FooterLink = { label: string; href: string; external?: boolean };

/** The main row. "Back to top" is added by each footer itself. */
export const MAIN_LINKS: FooterLink[] = [
  { label: "Security lab", href: "/lab" },
  { label: "Services", href: "/services" },
  { label: "Demos", href: "/demos" },
];

export const PRODUCT_LINKS: FooterLink[] = [
  { label: "Notes", href: "/notes" },
  { label: "Update yourself", href: "/news" },
  { label: "Design", href: "/design" },
  { label: "Play games", href: GAMES_URL, external: true },
  { label: "Games to buy", href: "https://steam.yashdingar.in", external: true },
  { label: "Test peripherals", href: "/testperipherals", external: true },
  { label: "UniDrive", href: UNIDRIVE_URL, external: true },
  { label: "Speed Combine", href: SPEED_COMBINE_URL, external: true },
];
