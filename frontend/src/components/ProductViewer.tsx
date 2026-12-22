"use client";

import Image from "next/image";
import { PointerEvent, useEffect, useRef, useState } from "react";
import { Product, productEnquiryLink } from "@/lib/site";

type ViewerProps = {
  products: Product[];
  index: number; // which product is open
  onChange: (index: number) => void; // go to another product
  onClose: () => void;
};

// Pop-up 3D showcase: the product spins in, keeps turning slowly,
// the visitor can drag it to turn it, and use arrows to see the next one.
export default function ProductViewer({ products, index, onChange, onClose }: ViewerProps) {
  const product = products[index];
  const total = products.length;
  const [spinKey, setSpinKey] = useState(0); // changing this replays the spin
  const [drag, setDrag] = useState<number | null>(null); // angle while dragging
  const startX = useRef(0);

  function go(step: number) {
    onChange((index + step + total) % total);
  }

  // Esc closes, arrow keys change product
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % total);
      if (e.key === "ArrowLeft") onChange((index - 1 + total) % total);
    }
    document.addEventListener("keydown", onKey);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
    };
  }, [onClose, onChange, index, total]);

  function onDown(e: PointerEvent<HTMLDivElement>) {
    startX.current = e.clientX;
    setDrag(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (drag === null) return;
    setDrag(Math.max(-70, Math.min(70, (e.clientX - startX.current) * 0.45)));
  }
  function onUp() {
    setDrag(null);
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={product.name} className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      {/* Dark blurred background (click to close) */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 cursor-default bg-ink/70 backdrop-blur-md"
      />

      <div className="animate-viewer-in relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-cream shadow-2xl md:grid-cols-2">
        {/* ---------- 3D stage ---------- */}
        <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#123f3d] via-teal to-[#0f2f2e] px-8 pb-16 pt-10">
          <div aria-hidden className="bg-tiles absolute inset-0" />
          {/* Slowly turning light rays behind the product */}
          <div
            aria-hidden
            className="animate-spin-slow absolute left-1/2 top-1/2 h-[160%] w-[160%] -translate-x-1/2 -translate-y-1/2 opacity-70"
            style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgb(227 154 45 / 0.28) 30deg, transparent 60deg, transparent 120deg, rgb(247 207 166 / 0.2) 150deg, transparent 180deg, transparent 240deg, rgb(227 154 45 / 0.28) 270deg, transparent 300deg)" }}
          />

          <div
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="relative w-full max-w-[290px] cursor-grab touch-none select-none active:cursor-grabbing"
          >
            <div key={`${product.id}-${spinKey}`} className="animate-spin-reveal">
              <div
                className={drag === null ? "animate-turntable" : ""}
                style={drag === null ? undefined : { transform: `perspective(1000px) rotateY(${drag}deg)` }}
              >
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand-light shadow-2xl shadow-black/50 ring-4 ring-white/25">
                  {product.image_url && (
                    <Image
                      src={product.image_url}
                      alt={`${product.name} – ${product.category} | Indian Silicon Industry`}
                      fill
                      draggable={false}
                      sizes="(max-width: 768px) 80vw, 320px"
                      className="pointer-events-none object-cover"
                    />
                  )}
                  <span aria-hidden className="viewer-shine" />
                </div>
              </div>
            </div>
            {/* Shadow on the "floor" */}
            <div aria-hidden className="animate-floor-shadow mx-auto mt-7 h-5 w-3/4 rounded-[50%] bg-black/45 blur-md" />
          </div>

          {/* Previous / next arrows */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous product"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/10 text-xl text-cream backdrop-blur transition hover:scale-110 hover:bg-white/25"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next product"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/10 text-xl text-cream backdrop-blur transition hover:scale-110 hover:bg-white/25"
              >
                ›
              </button>
              <p className="absolute left-4 top-4 rounded-full bg-black/25 px-3 py-1 text-xs font-semibold text-cream/90">
                {index + 1} / {total}
              </p>
            </>
          )}

          <button
            type="button"
            onClick={() => setSpinKey((k) => k + 1)}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-cream backdrop-blur transition hover:bg-white/25"
          >
            ⟳ Spin again · drag to turn
          </button>
        </div>

        {/* ---------- Details ---------- */}
        <div key={product.id} className="relative flex flex-col p-6 md:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-sand text-lg transition hover:rotate-90 hover:border-terracotta hover:text-terracotta"
          >
            ✕
          </button>

          <p className="animate-fade-up text-[11px] font-bold uppercase tracking-[0.25em] text-clay" style={{ animationDelay: "250ms" }}>
            {product.category}
          </p>
          <h3 className="animate-fade-up mt-2 pr-10 font-serif text-3xl leading-tight md:text-4xl" style={{ animationDelay: "350ms" }}>
            {product.name}
          </h3>

          <div className="animate-fade-up mt-5 flex flex-wrap gap-2" style={{ animationDelay: "450ms" }}>
            {product.code && (
              <span className="rounded-full bg-terracotta/10 px-3 py-1.5 text-sm font-semibold text-terracotta-dark">🏷️ {product.code}</span>
            )}
            {product.size && (
              <span className="rounded-full bg-teal/10 px-3 py-1.5 text-sm font-semibold text-teal">📏 {product.size}</span>
            )}
          </div>

          <ul className="mt-6 space-y-3 text-sm text-ink/75">
            {[
              "✅ Strong, long-lasting mould quality",
              "🚚 Delivery across India",
              "💬 Best wholesale rate on WhatsApp",
            ].map((line, i) => (
              <li key={line} className="animate-fade-up" style={{ animationDelay: `${550 + i * 100}ms` }}>
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-8">
            <a
              href={productEnquiryLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine animate-fade-up block rounded-full bg-[#25D366] px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-[#25D366]/30 transition hover:-translate-y-0.5 hover:brightness-95"
              style={{ animationDelay: "850ms" }}
            >
              Get rate on WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-ink/50">Use ‹ › to see more · Esc or tap outside to close</p>
          </div>
        </div>
      </div>
    </div>
  );
}