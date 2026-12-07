import Image from "next/image";
import { GENERAL_ENQUIRY_LINK } from "@/lib/site";

export default function Navbar({ hasGallery }: { hasGallery: boolean }) {
  const links = [
    { href: "#categories", label: "Categories" },
    { href: "#products", label: "Products" },
    { href: "#why", label: "Why ISI" },
    ...(hasGallery ? [{ href: "#gallery", label: "Gallery" }] : []),
    { href: "#contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand/40 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" className="flex items-center gap-3">
          <Image
            src="/images/logo/isi-logo.png"
            alt="ISI logo"
            width={44}
            height={44}
            className="rounded-full"
          />
          <div className="leading-tight">
            <p className="font-serif text-lg font-semibold text-ink md:text-xl">
              Indian Silicon Industry
            </p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-terracotta">
              ISI · 25 Years of Trust
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium text-ink/80 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-terracotta">
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href={GENERAL_ENQUIRY_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-cream transition hover:bg-terracotta-dark"
        >
          WhatsApp Us
        </a>
      </div>
    </header>
  );
}