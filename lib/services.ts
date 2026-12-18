// Freelance services shown on /services. Each plan's pay link is a fixed-amount Razorpay
// Payment Page that redirects to /services/thank-you after a successful payment.

export const SERVICES_CONTACT = {
  name: "Yash Dingar",
  email: "yashdingar17@gmail.com",
  location: "India",
  updated: "12 November 2026",
  /** WhatsApp number in international format, digits only (used for wa.me links). */
  whatsapp: "917007651602",
};

/** wa.me link that opens a chat with a pre-filled message. */
export const whatsappLink = (message: string) =>
  `https://wa.me/${SERVICES_CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;

export type Plan = {
  id: string;
  name: string;
  blurb: string;
  price: number;
  unit?: string;
  features: string[];
  /** Razorpay Payment Page for exactly `price`. Empty hides the pay button. */
  payUrl: string;
  /** Same service priced in USD, paid through a PayPal payment link. Shown only to visitors outside India. */
  usd?: number;
  paypalUrl?: string;
  featured?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "fix",
    name: "Fixes & maintenance",
    blurb: "Bug fixes, updates and small changes to an existing site or app.",
    price: 499,
    unit: "/ task",
    features: ["Bug fixes & small edits", "Content updates", "Delivered in 1–3 days"],
    payUrl: "https://rzp.io/rzp/yashdingar-fix",
    usd: 9,
    paypalUrl: "https://www.paypal.com/ncp/payment/NM62Y586D27KE",
  },
  {
    id: "website",
    name: "Website",
    blurb: "Business, portfolio or landing website.",
    price: 4999,
    features: ["Up to 5 pages", "Mobile-friendly design", "Contact form & hosting setup", "Delivered in 7–10 days"],
    payUrl: "https://rzp.io/rzp/yashdingar-website",
    usd: 59,
    paypalUrl: "https://www.paypal.com/ncp/payment/W9725BUZ63A2S",
    featured: true,
  },
  {
    id: "software",
    name: "Custom software",
    blurb: "Automation scripts and custom tools.",
    price: 7999,
    features: ["Data processing & automation", "Integrations with your tools", "Delivered in 1–2 weeks"],
    payUrl: "https://rzp.io/rzp/yashdingar-software",
    usd: 95,
    paypalUrl: "https://www.paypal.com/ncp/payment/3S33LKWMJRA3N",
  },
  {
    id: "webapp",
    name: "Web application",
    blurb: "Dashboards, portals and booking tools.",
    price: 14999,
    features: ["User login & database", "Admin dashboard", "Delivered in 2–4 weeks"],
    payUrl: "https://rzp.io/rzp/yashdingar-webapp",
    usd: 179,
    paypalUrl: "https://www.paypal.com/ncp/payment/5J4P8CWE8ZUC6",
  },
];

export const SERVICE_AREAS = [
  { title: "Websites", description: "Fast, responsive sites for businesses, portfolios and personal brands." },
  { title: "Web applications", description: "Dashboards, portals and booking tools with logins, databases and admin panels." },
  { title: "Custom software", description: "Scripts and tools that automate repetitive work and connect your systems." },
  { title: "Fixes & maintenance", description: "Bug fixes, speed improvements and small changes to an existing site or app." },
  { title: "Security check-up", description: "A review of a site or app you already have: find the security holes and get a clear plan to fix them." },
];

/** The security check-up service: what's checked, and what you get. Quoted per project. */
export const SECURITY_AUDIT = {
  checks: [
    "Security headers, HTTPS and cookie settings",
    "Login, sessions and password handling",
    "Access control: can users see or change data that isn't theirs?",
    "Injection and XSS in forms, search boxes and URLs",
    "Database and Firebase / Supabase security rules",
    "Exposed secrets, admin pages and outdated dependencies",
  ],
  deliverables: [
    "A plain-language report ranked by risk",
    "Step-by-step fixes, or I fix them for you",
    "A free re-check after the fixes",
  ],
};

export const PROCESS = [
  { title: "Discuss", description: "Tell me what you need over email. I'll ask the right questions." },
  { title: "Quote", description: "You get a fixed price, scope and timeline in writing." },
  { title: "Pay", description: "Pay the agreed amount securely through Razorpay (UPI, cards, netbanking) or PayPal (USD)." },
  { title: "Deliver", description: "I build it, share progress, and deliver files or a live link." },
];

export const POLICY_LINKS = [
  { href: "/services/terms", label: "Terms" },
  { href: "/services/privacy", label: "Privacy" },
  { href: "/services/refund", label: "Refunds" },
  { href: "/services/delivery", label: "Delivery" },
  { href: "/services/contact", label: "Contact" },
];

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Common questions, shown on /services and published as FAQPage structured data. Keep answers in line with the plans and policies. */
export const FAQ = [
  {
    q: "How much does a website cost?",
    a: "A business, portfolio or landing website of up to 5 pages costs ₹4,999 and is delivered in 7–10 days. Web applications with logins and an admin dashboard start at ₹14,999, and small fixes are ₹499 per task.",
  },
  {
    q: "How long does a project take?",
    a: "Fixes take 1–3 days, websites 7–10 days, custom software 1–2 weeks and web applications 2–4 weeks. You get the exact timeline in writing with your quote.",
  },
  {
    q: "How do I pay?",
    a: "After we agree on the scope and a fixed price, you pay securely through Razorpay using UPI, cards or netbanking. Clients outside India can pay the USD equivalent through PayPal.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. If you cancel before work starts you get a full refund. If the delivered work doesn't match what was agreed in writing, email me within 3 days of delivery. Approved refunds reach your original payment method in 5–7 working days.",
  },
  {
    q: "Can you check my existing website or app for security problems?",
    a: "Yes. The security check-up reviews headers, logins, access control, injection and XSS, database rules and exposed secrets. You get a plain-language report ranked by risk, step-by-step fixes and a free re-check. I only test systems you own, with your written permission.",
  },
  {
    q: "Do you work with clients outside India?",
    a: "Yes. All work is delivered online, by email or as a live link, so I can work with you remotely wherever you are.",
  },
];
