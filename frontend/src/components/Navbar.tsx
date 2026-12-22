"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GENERAL_ENQUIRY_LINK } from "@/lib/site";

export default function Navbar({ hasGallery }: { hasGallery: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(""); // section on screen right now
  const [pill, setPill] = useState({ left: 0, width: 0 }); // position of the sliding highlight
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const links = [
    { id: "categories", label: "Categories", icon: "🧱" },
    { id: "products", label: "Products", icon: "📦" },
    { id: "why", label: "Why ISI", icon: "⭐" },
    ...(hasGallery ? [{ id: "gallery", label: "Gallery", icon: "🖼️" }] : []),
    { id: "contact", label: "Contact", icon: "📞" },
  ];

  // While scrolling: shrink the bar, fill the progress line, find the current section
  useEffect(() => {
    const ids = ["categories", "products", "why", ...(hasGallery ? ["gallery"] : []), "contact"];

    function onScroll() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 20);
      setProgress(max > 0 ? Math.min(1, y / max) : 0);

      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
      }
      // At the very bottom of the page, the last section counts as current
      const last = ids[ids.length - 1];
      if (max > 0 && y >= max - 4 && document.getElementById(last)) current = last;
      setActive(current);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hasGallery]);

  // Move the coloured pill under the current link
  useEffect(() => {
    function place() {
      const el = active ? linkRefs.current[active] : null;
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : { left: 0, width: 0 });
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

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
            className="rounded-full shadow-md transition duration-500 group-hover:rotate-[15deg] group-hover:scale-110"
          />
          <div className="leading-tight">
            <p className="font-serif text-lg font-semibold text-ink md:text-xl">Indian Silicon Industry</p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-terracotta">ISI · 25 Years of Trust</p>
          </div>
        </a>

        {/* Computer menu with a sliding highlight */}
        <nav
          aria-label="Main"
          className="relative hidden items-center gap-1 rounded-full border border-sand/50 bg-white/40 p-1 text-sm font-medium shadow-sm backdrop-blur lg:flex"
        >
          <span
            aria-hidden
            className="absolute bottom-1 top-1 rounded-full bg-gradient-to-r from-terracotta to-clay shadow-md shadow-terracotta/30 transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{ left: pill.left, width: pill.width, opacity: pill.width ? 1 : 0 }}
          />
          {links.map((link) => (
            <a
              key={link.id}
              ref={(el) => {
                linkRefs.current[link.id] = el;
              }}
              href={`/#${link.id}`}
              aria-current={active === link.id ? "location" : undefined}
              className={`group relative z-10 flex items-center gap-1.5 rounded-full px-4 py-2 transition-colors duration-300 ${
                active === link.id ? "text-cream" : "text-ink/75 hover:text-terracotta"
              }`}
            >
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-125">
                {link.icon}
              </span>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={GENERAL_ENQUIRY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine relative hidden shrink-0 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#25D366]/30 transition hover:-translate-y-0.5 sm:inline-flex sm:items-center sm:gap-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping-soft absolute inset-0 rounded-full bg-white" />
              <span className="relative h-2 w-2 rounded-full bg-white" />
            </span>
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

      {/* Mobile menu: items slide in one by one */}
      <div
        className={`overflow-hidden transition-all duration-500 lg:hidden ${
          menuOpen ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 border-t border-sand/40 px-5 py-4">
          {links.map((link, i) => (
            <a
              key={link.id}
              href={`/#${link.id}`}
              onClick={() => setMenuOpen(false)}
              aria-current={active === link.id ? "location" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition duration-500 ${
                menuOpen ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              } ${active === link.id ? "bg-terracotta/10 text-terracotta" : "text-ink/80 hover:bg-sand-light/60 hover:text-terracotta"}`}
              style={{ transitionDelay: menuOpen ? `${i * 60}ms` : "0ms" }}
            >
              <span aria-hidden>{link.icon}</span>
              {link.label}
            </a>
          ))}
          <a
            href={GENERAL_ENQUIRY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 rounded-full bg-[#25D366] px-5 py-3 text-center text-sm font-semibold text-white"
          >
            💬 WhatsApp Us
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