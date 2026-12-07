"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CATEGORIES, Product, productEnquiryLink } from "@/lib/site";

const PAGE_SIZE = 24;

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
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">
          What we offer
        </p>
        <h2 className="mt-2 font-serif text-4xl md:text-5xl">Explore by category</h2>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => chooseCategory(cat.slug)}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl text-left shadow-sm"
            >
              <Image
                src={cat.cover}
                alt={cat.label}
                fill
                sizes="(max-width: 768px) 50vw, 20vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
              <div className="absolute bottom-0 p-4">
                <p className="font-serif text-xl leading-tight text-cream">{cat.label}</p>
                <p className="mt-1 text-xs text-sand-light">{counts[cat.slug] ?? 0} items</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="scroll-mt-16 bg-white/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">
                Our collection
              </p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">Products</h2>
            </div>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Search by name or design code (e.g. OT-07)"
              className="w-full rounded-full border border-sand bg-cream px-5 py-3 text-sm outline-none focus:border-terracotta md:w-96"
            />
          </div>

          {/* Category filter chips */}
          <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
            {[{ slug: "all", label: "All" }, ...CATEGORIES].map((cat) => (
              <button
                key={cat.slug}
                onClick={() => {
                  setActive(cat.slug);
                  setVisible(PAGE_SIZE);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  active === cat.slug
                    ? "bg-ink text-cream"
                    : "border border-sand bg-cream text-ink/80 hover:border-terracotta"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm text-ink/60">{filtered.length} products</p>

          {/* Product grid */}
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.slice(0, visible).map((product) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-sand/50 bg-cream shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-sand-light">
                  {product.image_url && (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-terracotta">
                    {product.category}
                  </p>
                  <h3 className="mt-1 flex-1 font-serif text-xl leading-snug">{product.name}</h3>
                  {product.size && (
                    <p className="mt-1 text-sm text-ink/60">Size: {product.size}</p>
                  )}
                  <a
                    href={productEnquiryLink(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 rounded-full bg-[#25D366] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:brightness-95"
                  >
                    Get rate on WhatsApp
                  </a>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="mt-10 text-center text-ink/60">
              No products found. Try another name or design code.
            </p>
          )}

          {visible < filtered.length && (
            <div className="mt-10 text-center">
              <button
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-full border border-ink px-8 py-3 text-sm font-semibold transition hover:bg-ink hover:text-cream"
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