"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import ProductViewer from "@/components/ProductViewer";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import { productPath } from "@/lib/product-url";
import { CATEGORIES, Product, productEnquiryLink } from "@/lib/site";

// Each category gets its own colour (used on cards, badges and lines)
export const CARD_COLORS = [
  { badge: "bg-terracotta", glow: "from-terracotta/85 via-terracotta/25", text: "text-terracotta", bar: "from-terracotta to-clay" },
  { badge: "bg-ochre-dark", glow: "from-ochre-dark/85 via-ochre/25", text: "text-ochre-dark", bar: "from-ochre-dark to-ochre" },
  { badge: "bg-teal", glow: "from-teal/85 via-teal/25", text: "text-teal", bar: "from-teal to-moss" },
  { badge: "bg-moss", glow: "from-moss/85 via-moss/25", text: "text-moss", bar: "from-moss to-ochre" },
  { badge: "bg-clay", glow: "from-clay/85 via-clay/25", text: "text-clay", bar: "from-clay to-ochre" },
];

export function colorFor(slug?: string | null) {
  const i = CATEGORIES.findIndex((c) => c.slug === slug);
  return CARD_COLORS[(i < 0 ? 0 : i) % CARD_COLORS.length];
}

// Product cards + the 3D viewer. Used on the home page and on every category page.
export default function ProductGrid({ products, className = "" }: { products: Product[]; className?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const close = useCallback(() => setOpenIndex(null), []);

  return (
    <>
      <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}>
        {products.map((product, i) => {
          const color = colorFor(product.category_slug);
          const page = productPath(product);
          return (
            <Reveal key={product.id} delay={(i % 4) * 80} className="h-full">
              <TiltCard className="h-full rounded-2xl" max={6}>
                <div className="group relative h-full rounded-2xl p-[2px] transition duration-500 hover:-translate-y-1.5">
                  {/* Colourful moving border that shows on hover */}
                  <div aria-hidden className="animate-gradient absolute inset-0 rounded-2xl bg-gradient-to-r from-ochre via-clay to-teal opacity-0 transition duration-500 group-hover:opacity-100" />
                  <article className="relative flex h-full flex-col overflow-hidden rounded-[14px] bg-cream text-ink shadow-xl shadow-black/20">
                    {/* Tap the photo to open the 3D viewer */}
                    <button
                      type="button"
                      onClick={() => setOpenIndex(i)}
                      aria-label={`View ${product.name} in 3D`}
                      className="relative block aspect-square w-full cursor-zoom-in overflow-hidden bg-sand-light"
                    >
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
                        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider text-white shadow-md ${color.badge}`}>
                          {product.code}
                        </span>
                      )}
                      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/75 px-3 py-1.5 text-xs font-semibold text-cream backdrop-blur transition duration-300 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                        👁 Tap to view in 3D
                      </span>
                    </button>
                    {/* Thin colour line in the category colour */}
                    <div className={`h-1 bg-gradient-to-r ${color.bar}`} />
                    <div className="flex flex-1 flex-col p-4">
                      <p className={`text-[11px] font-bold uppercase tracking-[0.2em] ${color.text}`}>{product.category}</p>
                      <h3 className="mt-1 flex-1 font-serif text-xl leading-snug">
                        {page ? (
                          <a href={page} className="transition hover:text-terracotta">
                            {product.name}
                          </a>
                        ) : (
                          product.name
                        )}
                      </h3>
                      {product.size && <p className="mt-1 text-sm text-ink/60">Size: {product.size}</p>}
                      <a
                        href={productEnquiryLink(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-shine mt-4 rounded-full bg-[#25D366] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:brightness-95"
                      >
                        Get rate on WhatsApp
                      </a>
                      {page && (
                        <a href={page} className="mt-2 text-center text-xs font-semibold text-ink/55 transition hover:text-terracotta">
                          View full details →
                        </a>
                      )}
                    </div>
                  </article>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>

      {openIndex !== null && products[openIndex] && (
        <ProductViewer products={products} index={openIndex} onChange={setOpenIndex} onClose={close} />
      )}
    </>
  );
}