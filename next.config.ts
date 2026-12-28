import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const permissionsPolicy = { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" };

/**
 * Content-Security-Policy for the public site (admin keeps its own headers: Google sign-in needs more).
 * Next.js injects inline bootstrap scripts, so script-src needs 'unsafe-inline' without per-request nonces;
 * the rest is locked down: no plugins, no <base> hijacking, forms post only here, nobody can frame the site.
 */
const isDev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  // Contact form email (Web3Forms) and the lab's breach check (Have I Been Pwned range API).
  `connect-src 'self' https://api.web3forms.com https://api.pwnedpasswords.com${isDev ? " ws:" : ""}`,
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const publicHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  async redirects() {
    // Old CV location, still linked from the previous site and elsewhere.
    return [
      { source: "/images/stock/cv.pdf", destination: "/cv/yash-dingar-resume.pdf", permanent: false },
      // A common misspelling of the peripheral tester.
      { source: "/testperiferals", destination: "/testperipherals", permanent: true },
    ];
  },
  async rewrites() {
    // Tech Brief is a separate app on Cloudflare Workers, served here under /news.
    const news = "https://tech-brief.yashdingar17.workers.dev/news";
    // The design style gallery is another one, served under /design.
    const design = "https://design-styles.yashdingar17.workers.dev/design";
    // So is the peripheral tester, served under /testperipherals.
    const peripherals = "https://test-peripherals.yashdingar17.workers.dev/testperipherals";
    return [
      { source: "/news", destination: news },
      { source: "/news/:path*", destination: `${news}/:path*` },
      { source: "/design", destination: design },
      { source: "/design/:path*", destination: `${design}/:path*` },
      { source: "/testperipherals", destination: peripherals },
      { source: "/testperipherals/:path*", destination: `${peripherals}/:path*` },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The peripheral tester needs the camera and microphone, so it sends its own policies.
      { source: "/((?!testperipherals(?:/|$)).*)", headers: [permissionsPolicy] },
      // The gallery under /design sends its own, stricter policy, and so does the peripheral tester.
      { source: "/((?!admin|api/cert|(?:design|testperipherals)(?:/|$)).*)", headers: publicHeaders },
      // Stored certificates are framed by our own full-screen viewer, so allow same-origin framing only.
      {
        source: "/api/cert/:id",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          // Google sign-in uses a popup that must be able to message back.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      { source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "X-Frame-Options", value: "DENY" }] },
    ];
  },
};

export default nextConfig;
