"use client";

import { useMemo, useState } from "react";
import Reveal from "@/components/Reveal";
import { whatsappLink } from "@/lib/site";

// Oxide colours we sell (screen colours are only close to the real shade)
const COLOURS = [
  { name: "Red", hex: "#9b3a28" },
  { name: "Yellow", hex: "#d6a23a" },
  { name: "Black", hex: "#2f2c2a" },
  { name: "Brown", hex: "#6a4330" },
  { name: "White", hex: "#ebe8e1" },
  { name: "Green", hex: "#4e6a45" },
  { name: "Blue", hex: "#3c5878" },
  { name: "Orange", hex: "#c7652e" },
];

type Tile = { d: string; alt: boolean; delay: number };

const W = 400;
const H = 260;

// Hexagon (honeycomb) paver layout
function hexTiles(): Tile[] {
  const r = 22;
  const w = Math.sqrt(3) * r;
  const tiles: Tile[] = [];
  for (let row = -1; row * r * 1.5 < H + r; row++) {
    for (let col = -1; col * w < W + w; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0);
      const cy = row * r * 1.5;
      const pts = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 180) * (60 * k - 30);
        return `${(cx + (r - 1.5) * Math.cos(a)).toFixed(1)},${(cy + (r - 1.5) * Math.sin(a)).toFixed(1)}`;
      });
      tiles.push({ d: `M${pts.join("L")}Z`, alt: (row + col) % 3 === 0, delay: (cx + cy) * 1.1 });
    }
  }
  return tiles;
}

// Brick layout (rows shifted by half a brick)
function brickTiles(): Tile[] {
  const bw = 62;
  const bh = 30;
  const gap = 3;
  const tiles: Tile[] = [];
  for (let row = 0; row * bh < H; row++) {
    const shift = row % 2 ? -bw / 2 : 0;
    for (let col = 0; col * bw + shift < W; col++) {
      const x = col * bw + shift;
      const y = row * bh;
      tiles.push({
        d: `M${x + gap / 2},${y + gap / 2}h${bw - gap}v${bh - gap}h${-(bw - gap)}Z`,
        alt: (row + col) % 2 === 0,
        delay: (x + y) * 1.1,
      });
    }
  }
  return tiles;
}

const PATTERNS = [
  { id: "hex", label: "⬢ Hexagon", make: hexTiles },
  { id: "brick", label: "▭ Brick", make: brickTiles },
];

export default function ColourPlayground() {
  const [main, setMain] = useState(0);
  const [second, setSecond] = useState(4);
  const [mix, setMix] = useState(false);
  const [pattern, setPattern] = useState("hex");

  const tiles = useMemo(() => (PATTERNS.find((p) => p.id === pattern) ?? PATTERNS[0]).make(), [pattern]);
  const a = COLOURS[main];
  const b = COLOURS[second];
  const choice = mix ? `${a.name} + ${b.name}` : a.name;
  const askLink = whatsappLink(
    `Hi ISI, I am interested in ${mix ? `${a.name} and ${b.name}` : a.name} oxide colour. Please share the rate and packing details.`
  );

  return (
    <section id="colours" className="relative isolate scroll-mt-16 overflow-hidden bg-gradient-to-b from-[#f6ead9] via-[#f4dfc4] to-[#f6ead9] py-24">
      <div aria-hidden className="animate-blob absolute -left-24 top-10 -z-10 h-96 w-96 rounded-full bg-ochre/25 blur-3xl" />
      <div aria-hidden className="animate-blob absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-terracotta/20 blur-3xl [animation-delay:-8s]" />

      <div className="mx-auto max-w-7xl px-5">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">🎨 Colour playground</p>
          <h2 className="mt-2 font-serif text-4xl md:text-5xl">
            Try our <span className="text-shimmer italic">oxide colours</span>
          </h2>
          <p className="mt-3 max-w-xl text-ink/65">Tap a colour and watch the tiles change. Mix two colours for a pattern floor.</p>
        </Reveal>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* Tile preview */}
          <Reveal variant="zoom">
            <div className="relative overflow-hidden rounded-3xl bg-[#c9c1b4] shadow-2xl shadow-ink/20 ring-4 ring-white/60">
              <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Paver tiles in ${choice}`}>
                <defs>
                  <linearGradient id="tile-light" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
                    <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.22" />
                  </linearGradient>
                  <filter id="tile-grain">
                    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
                    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" />
                    <feComposite in2="SourceGraphic" operator="in" />
                  </filter>
                </defs>
                {tiles.map((t, i) => (
                  <path
                    key={`${pattern}-${i}`}
                    d={t.d}
                    fill={mix && t.alt ? b.hex : a.hex}
                    style={{ transition: "fill 0.6s ease", transitionDelay: `${t.delay}ms` }}
                  />
                ))}
                {/* Light, shadow and a little concrete texture on top */}
                <rect width={W} height={H} fill="url(#tile-light)" pointerEvents="none" />
                <rect width={W} height={H} fill="#000" filter="url(#tile-grain)" pointerEvents="none" />
              </svg>
              <p className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-3 py-1.5 text-xs font-semibold text-cream backdrop-blur">
                {choice}
              </p>
            </div>
            <p className="mt-3 text-xs text-ink/50">
              Screen colours are close to the real shade. The final colour depends on cement, mix and how much colour is
              used.
            </p>
          </Reveal>

          {/* Controls */}
          <Reveal delay={150}>
            <p className="text-sm font-semibold text-ink/80">{mix ? "1st colour" : "Choose a colour"}</p>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {COLOURS.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setMain(i)}
                  aria-pressed={main === i}
                  className={`group flex flex-col items-center gap-1.5 rounded-2xl p-2 transition hover:-translate-y-1 ${
                    main === i ? "bg-white shadow-lg" : "hover:bg-white/60"
                  }`}
                >
                  <span
                    className={`h-12 w-12 rounded-full shadow-inner ring-2 transition duration-300 group-hover:scale-110 ${
                      main === i ? "scale-110 ring-terracotta" : "ring-white"
                    }`}
                    style={{ background: c.hex }}
                  />
                  <span className="text-xs font-semibold text-ink/75">{c.name}</span>
                </button>
              ))}
            </div>

            {/* Mix two colours */}
            <label className="mt-6 flex cursor-pointer items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={mix}
                onClick={() => setMix((v) => !v)}
                className={`relative h-7 w-12 rounded-full transition ${mix ? "bg-terracotta" : "bg-sand"}`}
              >
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${mix ? "left-6" : "left-1"}`} />
              </button>
              <span className="text-sm font-semibold text-ink/80">Mix two colours</span>
            </label>

            {mix && (
              <div className="animate-fade-up mt-4">
                <p className="text-sm font-semibold text-ink/80">2nd colour</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {COLOURS.map((c, i) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSecond(i)}
                      aria-label={`2nd colour ${c.name}`}
                      aria-pressed={second === i}
                      className={`h-9 w-9 rounded-full ring-2 transition hover:scale-110 ${second === i ? "scale-110 ring-terracotta" : "ring-white"}`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Pattern */}
            <div className="mt-6 flex gap-2">
              {PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPattern(p.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    pattern === p.id ? "bg-ink text-cream shadow-md" : "border border-sand bg-white/60 text-ink/75 hover:border-terracotta"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <a
              href={askLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine mt-8 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25D366]/30 transition hover:-translate-y-0.5"
            >
              💬 Ask rate for {choice}
            </a>
            <a href="/products/oxide-colours" className="ml-4 text-sm font-semibold text-terracotta hover:underline">
              See oxide colours →
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}