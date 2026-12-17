"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import Reveal from "@/components/Reveal";
import { CATEGORIES, Product, productEnquiryLink } from "@/lib/site";

const PAGE_SIZE = 24;

// Each category card gets its own colour (badge + hover glow)
const CARD_COLORS = [
  { badge: "bg-terracotta", glow: "from-terracotta/85 via-terracotta/25" },
  { badge: "bg-ochre-dark", glow: "from-ochre-dark/85 via-ochre/25" },
  { badge: "bg-teal", glow: "from-teal/85 via-teal/25" },
  { badge: "bg-moss", glow: "from-moss/85 via-moss/25" },
  { badge: "bg-clay", glow: "from-clay/85 via-clay/25" },
];

export default function Catalog({ products }: { products: Product[] }) {
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const p of products) {
      const slug = p.category_slug ?? "";
      result[slug] = (result[slug] ?? 0) + 1;
    }
    return result;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (active === "all" || p.category_slug === active) &&
        (!q || p.name.toLowerCase().includes(q) || (p.code ?? "").toLowerCase().includes(q))
    );
  }, [products, active, query]);

  function chooseCategory(slug: string) {
    setActive(slug);
    setVisible(PAGE_SIZE);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      {/* Category cards */}
      <section id="categories" className="relative isolate scroll-mt-20 overflow-hidden bg-gradient-to-b from-[#f3b896]/40 via-cream to-sand-light py-24">
        <div aria-hidden className="animate-blob absolute -right-24 top-20 -z-10 h-96 w-96 rounded-full bg-ochre/25 blur-3xl" />
        <div aria-hidden className="animate-blob absolute -left-24 bottom-10 -z-10 h-80 w-80 rounded-full bg-teal/15 blur-3xl [animation-delay:-8s]" />
        <div className="mx-auto max-w-7xl px-5">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">What we offer</p>
          <h2 className="mt-2 font-serif text-4xl md:text-5xl">
            Explore by <span className="italic text-clay">category</span>
          </h2>
          <p className="mt-3 max-w-xl text-ink/65">
            From moulds and machines to oxide colours and chemicals – tap a category to see every design.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat, i) => {
            const color = CARD_COLORS[i % CARD_COLORS.length];
            return (
            <Reveal key={cat.slug} delay={(i % 5) * 90} variant="zoom">
              <button
                type="button"
                onClick={() => chooseCategory(cat.slug)}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl text-left shadow-sm ring-1 ring-sand/40 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-terracotta/25"
              >
                <Image
                  src={cat.cover}
                  alt={`${cat.label} by Indian Silicon Industry`}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover transition duration-[1200ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <div className={`absolute inset-0 bg-gradient-to-t ${color.glow} to-transparent opacity-0 transition duration-500 group-hover:opacity-100`} />
                <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-md ${color.badge}`}>
                  {counts[cat.slug] ?? 0} items
                </span>
                <div className="absolute bottom-0 p-4">
                  <p className="font-serif text-xl leading-tight text-cream">{cat.label}</p>
                  <p className="mt-2 translate-y-2 text-xs font-semibold uppercase tracking-widest text-cream opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    Explore →
                  </p>
                </div>
              </button>
            </Reveal>
            );
          })}
        </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="relative scroll-mt-16 bg-gradient-to-b from-sand-light via-[#f7e3c6] to-cream py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">Our collection</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">Products</h2>
            </div>
            <label className="relative block w-full md:w-96">
              <span className="sr-only">Search products</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
              >
                <path strokeLinecap="round" d="m21 21-4.3-4.3M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                placeholder="Search by name or design code (e.g. OT-07)"
                className="w-full rounded-full border border-sand bg-cream py-3 pl-11 pr-5 text-sm shadow-sm outline-none transition focus:border-terracotta focus:shadow-md focus:shadow-terracotta/10"
              />
            </label>
          </Reveal>

          {/* Category filter chips */}
          <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
            {[{ slug: "all", label: "All" }, ...CATEGORIES].map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setActive(cat.slug);
                  setVisible(PAGE_SIZE);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition duration-300 ${
                  active === cat.slug
                    ? "bg-terracotta text-cream shadow-md shadow-terracotta/30"
                    : "border border-sand bg-cream text-ink/80 hover:-translate-y-0.5 hover:border-terracotta hover:text-terracotta"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm text-ink/60">{filtered.length} products</p>

          {/* Product grid */}
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.slice(0, visible).map((product, i) => (
              <Reveal key={product.id} delay={(i % 4) * 80}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/80 shadow-md shadow-terracotta/5 backdrop-blur transition duration-500 hover:-translate-y-1.5 hover:border-terracotta/30 hover:shadow-xl hover:shadow-terracotta/15">
                  <div className="relative aspect-square overflow-hidden bg-sand-light">
                    {product.image_url && (
                      <Image
                        src={product.image_url}
                        alt={`${product.name} – ${product.category} | Indian Silicon Industry`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-700 group-hover:scale-110"
                      />
                    )}
                    {product.code && (
                      <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-terracotta shadow backdrop-blur">
                        {product.code}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">{product.category}</p>
                    <h3 className="mt-1 flex-1 font-serif text-xl leading-snug">{product.name}</h3>
                    {product.size && <p className="mt-1 text-sm text-ink/60">Size: {product.size}</p>}
                    <a
                      href={productEnquiryLink(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shine mt-4 rounded-full bg-[#25D366] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:brightness-95"
                    >
                      Get rate on WhatsApp
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="mt-10 text-center text-ink/60">No products found. Try another name or design code.</p>
          )}

          {visible < filtered.length && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="btn-shine rounded-full border border-ink px-8 py-3 text-sm font-semibold transition hover:bg-ink hover:text-cream"
              >
                Show more ({filtered.length - visible} left)
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}