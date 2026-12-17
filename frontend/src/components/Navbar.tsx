"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { GENERAL_ENQUIRY_LINK } from "@/lib/site";

export default function Navbar({ hasGallery }: { hasGallery: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/#categories", label: "Categories" },
    { href: "/#products", label: "Products" },
    { href: "/#why", label: "Why ISI" },
    ...(hasGallery ? [{ href: "/#gallery", label: "Gallery" }] : []),
    { href: "/#contact", label: "Contact" },
  ];

  // Shrink the bar and fill the progress line while scrolling
  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 20);
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-cream/90 shadow-[0_10px_30px_-15px_rgba(43,33,28,0.35)] backdrop-blur-md"
          : "bg-cream/60 backdrop-blur-sm"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 transition-all duration-300 ${
          scrolled ? "py-2" : "py-4"
        }`}
      >
        <a href="/" className="group flex items-center gap-3">
          <Image
            src="/images/logo/isi-logo.png"
            alt="Indian Silicon Industry (ISI) logo"
            width={44}
            height={44}
            className="rounded-full shadow-md transition duration-500 group-hover:rotate-[15deg]"
          />
          <div className="leading-tight">
            <p className="font-serif text-lg font-semibold text-ink md:text-xl">Indian Silicon Industry</p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-terracotta">ISI · 25 Years of Trust</p>
          </div>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium text-ink/80 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 transition hover:text-terracotta after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-terracotta after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={GENERAL_ENQUIRY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine hidden shrink-0 rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream shadow-md shadow-terracotta/30 transition hover:bg-terracotta-dark sm:inline-block"
          >
            WhatsApp Us
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-sand lg:hidden"
          >
            <span className={`h-0.5 w-5 rounded bg-ink transition duration-300 ${menuOpen ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`h-0.5 w-5 rounded bg-ink transition duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`h-0.5 w-5 rounded bg-ink transition duration-300 ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden transition-all duration-500 lg:hidden ${
          menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 border-t border-sand/40 px-5 py-4">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 font-medium text-ink/80 transition hover:bg-sand-light/60 hover:text-terracotta"
            >
              {link.label}
            </a>
          ))}
          <a
            href={GENERAL_ENQUIRY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 rounded-full bg-terracotta px-5 py-3 text-center text-sm font-semibold text-cream"
          >
            WhatsApp Us
          </a>
        </nav>
      </div>

      {/* Scroll progress line */}
      <div
        aria-hidden
        className="h-0.5 origin-left bg-gradient-to-r from-terracotta via-clay to-ochre"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  );
}