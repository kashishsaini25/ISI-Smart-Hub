import Image from "next/image";
import Reveal from "@/components/Reveal";
import { CATEGORIES, EMAIL, FACEBOOK_URL, GENERAL_ENQUIRY_LINK, INSTAGRAM_URL, PHONES } from "@/lib/site";

// Simple line icons that match the site style
const ICONS = {
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M14 21v-7h2.6l.4-3H14V9.2c0-.9.3-1.5 1.6-1.5H17V5.1c-.3 0-1.2-.1-2.3-.1-2.3 0-3.7 1.4-3.7 3.9V11H8.5v3H11v7h3Z" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m3.5 6.5 8.5 6 8.5-6" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z"
      />
    </svg>
  ),
};

// Social buttons: each one turns into its brand colour on hover
const SOCIALS = [
  {
    label: "Instagram",
    note: "Reels & new designs",
    href: INSTAGRAM_URL,
    icon: ICONS.instagram,
    iconBg: "bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af]",
    hover: "hover:border-[#dd2a7b]/60 hover:shadow-[#dd2a7b]/25",
  },
  {
    label: "Facebook",
    note: "Updates & photos",
    href: FACEBOOK_URL,
    icon: ICONS.facebook,
    iconBg: "bg-[#1877F2]",
    hover: "hover:border-[#1877F2]/60 hover:shadow-[#1877F2]/25",
  },
  {
    label: "Gmail",
    note: "Send us an email",
    href: EMAIL ? `mailto:${EMAIL}` : "",
    icon: ICONS.email,
    iconBg: "bg-[#EA4335]",
    hover: "hover:border-[#EA4335]/60 hover:shadow-[#EA4335]/25",
  },
  {
    label: "WhatsApp",
    note: "Get wholesale rates",
    href: GENERAL_ENQUIRY_LINK,
    icon: ICONS.whatsapp,
    iconBg: "bg-[#25D366]",
    hover: "hover:border-[#25D366]/60 hover:shadow-[#25D366]/25",
  },
].filter((s) => s.href); // hide any that are not filled in

const QUICK_LINKS = [
  { href: "/", label: "Home", emoji: "🏠" },
  { href: "/#categories", label: "Categories", emoji: "🗂️" },
  { href: "/#products", label: "All products", emoji: "🛒" },
  { href: "/#why", label: "Why ISI", emoji: "⭐" },
  { href: "/about", label: "About us", emoji: "👋" },
  { href: "/contact", label: "Contact", emoji: "📞" },
];

const CATEGORY_EMOJI: Record<string, string> = {
  "3d-wall-panels": "🧱",
  "indoor-tiles": "🏠",
  "outdoor-tiles": "🌿",
  "parking-tiles": "🚗",
  "ceiling-tiles": "✨",
  "sandstone-tiles": "🪨",
  moulds: "🧩",
  "tile-machines": "⚙️",
  "oxide-colours": "🎨",
  "construction-chemicals": "🧪",
};

function ColumnTitle({ emoji, children }: { emoji: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-sand">
      <span className="text-base">{emoji}</span>
      {children}
    </p>
  );
}

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-gradient-to-br from-ink via-[#2f1c13] to-[#3d2317] text-cream/75">
      {/* Background: tile grid + soft moving colour glows */}
      <div aria-hidden className="bg-tiles absolute inset-0 -z-10 opacity-60" />
      <div aria-hidden className="animate-blob absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-terracotta/30 blur-3xl" />
      <div aria-hidden className="animate-blob absolute -bottom-32 right-0 -z-10 h-80 w-80 rounded-full bg-ochre/20 blur-3xl [animation-delay:-9s]" />
      <div aria-hidden className="animate-blob absolute left-1/2 top-1/3 -z-10 h-72 w-72 rounded-full bg-teal/15 blur-3xl [animation-delay:-4s]" />

      {/* Moving colour line on top */}
      <div aria-hidden className="animate-gradient h-1 bg-gradient-to-r from-terracotta via-ochre to-teal" />

      {/* Call-to-action card */}
      <div className="mx-auto max-w-7xl px-5 pt-14">
        <Reveal variant="zoom">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-cream/10 bg-white/[0.04] p-7 text-center backdrop-blur md:flex-row md:text-left">
            <div className="flex items-center gap-4">
              <span className="animate-float text-5xl">💬</span>
              <div>
                <p className="font-serif text-3xl text-cream">Need a rate for your order?</p>
                <p className="mt-1 text-sm">Send us the design code and quantity on WhatsApp 🙌</p>
              </div>
            </div>
            <a
              href={GENERAL_ENQUIRY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine inline-flex shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25D366]/30 transition hover:-translate-y-0.5"
            >
              {ICONS.whatsapp}
              Get rate on WhatsApp
            </a>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_1fr_1.1fr]">
        {/* Brand + socials */}
        <Reveal>
          <a href="/" className="group flex items-center gap-3">
            <Image
              src="/images/logo/isi-logo.png"
              alt="Indian Silicon Industry (ISI) logo"
              width={56}
              height={56}
              className="rounded-full shadow-lg ring-2 ring-ochre/40 transition duration-700 group-hover:rotate-[360deg]"
            />
            <div className="leading-tight">
              <p className="font-serif text-2xl text-cream">Indian Silicon Industry</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-ochre">ISI · 25 Years of Trust</p>
            </div>
          </a>
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            🏭 Moulds, tile making machines, oxide colours and construction chemicals – everything to start and grow
            your tile business.
          </p>

          <div className="mt-7">
            <ColumnTitle emoji="🤝">Follow us</ColumnTitle>
          </div>
          <div className="mt-4 grid max-w-sm grid-cols-2 gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={s.label}
                className={`group flex items-center gap-3 rounded-2xl border border-cream/10 bg-white/[0.04] p-2.5 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.08] hover:shadow-lg ${s.hover}`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-md transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 ${s.iconBg}`}
                >
                  {s.icon}
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold text-cream">{s.label}</span>
                  <span className="block text-[11px] text-cream/50">{s.note}</span>
                </span>
              </a>
            ))}
          </div>
        </Reveal>

        {/* Quick links */}
        <Reveal delay={100}>
          <ColumnTitle emoji="🧭">Explore</ColumnTitle>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="group inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-ochre">
                  <span className="transition duration-300 group-hover:scale-125">{link.emoji}</span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Categories */}
        <Reveal delay={200}>
          <ColumnTitle emoji="📦">Products</ColumnTitle>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <a href={`/products/${cat.slug}`} className="group inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-ochre">
                  <span className="transition duration-300 group-hover:scale-125">{CATEGORY_EMOJI[cat.slug] ?? "•"}</span>
                  {cat.label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Contact */}
        <Reveal delay={300}>
          <ColumnTitle emoji="📍">Get in touch</ColumnTitle>
          <ul className="mt-4 space-y-3 text-sm">
            {PHONES.map((phone) => (
              <li key={phone}>
                <a
                  href={`tel:+91${phone.replace(/\s/g, "")}`}
                  className="group inline-flex items-center gap-2 transition hover:text-ochre"
                >
                  <span className="transition duration-300 group-hover:animate-bounce">📞</span>
                  +91 {phone}
                </a>
              </li>
            ))}
            {EMAIL && (
              <li>
                <a href={`mailto:${EMAIL}`} className="group inline-flex items-start gap-2 break-all transition hover:text-ochre">
                  <span className="transition duration-300 group-hover:animate-bounce">✉️</span>
                  {EMAIL}
                </a>
              </li>
            )}
            <li>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 transition hover:text-ochre"
              >
                <span className="transition duration-300 group-hover:animate-bounce">📸</span>
                @indian_silicon_industry
              </a>
            </li>
            <li className="inline-flex items-center gap-2 text-cream/60">
              <span>🚚</span>
              Wholesale orders welcome
            </li>
          </ul>
        </Reveal>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Indian Silicon Industry. Made with ❤️ in India.</p>
          <div className="flex items-center gap-4">
            <a href="/admin" className="underline-offset-4 transition hover:text-cream hover:underline">
              Owner login
            </a>
            <a
              href="#top"
              aria-label="Back to top"
              className="group flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 bg-white/5 text-base transition hover:-translate-y-1 hover:border-ochre hover:bg-ochre/20"
            >
              <span className="group-hover:animate-bounce">⬆️</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}