"use client";

import { useState } from "react";
import CountUp from "@/components/CountUp";
import Reveal from "@/components/Reveal";

const CARDS = [
  {
    emoji: "🏆",
    count: 25,
    suffix: "+",
    title: "Years of trust",
    back: "Two decades of experience serving tile and paver makers.",
    front: "from-ochre/25 to-ochre/5 text-ochre",
    backBg: "from-ochre-dark to-ochre",
  },
  {
    emoji: "🧱",
    count: 500,
    suffix: "+",
    title: "Mould designs",
    back: "Paver, tile, ceiling and 3D wall panel moulds in every style.",
    front: "from-clay/30 to-clay/5 text-[#f08a62]",
    backBg: "from-terracotta to-clay",
  },
  {
    emoji: "⚙️",
    count: 10,
    suffix: "",
    title: "Product categories",
    back: "Moulds, machines, oxide colours and chemicals from one place.",
    front: "from-moss/30 to-moss/5 text-[#a3cf7e]",
    backBg: "from-moss to-teal",
  },
  {
    emoji: "💬",
    count: 0,
    suffix: "",
    title: "Wholesale rates",
    back: "Quantity-based pricing. Message us on WhatsApp for the best rate.",
    front: "from-teal/35 to-teal/5 text-[#7fd1ca]",
    backBg: "from-teal to-[#123f3d]",
  },
];

// "Why ISI" section: cards with a counting number that flip over to show more
export default function WhyISI() {
  const [flipped, setFlipped] = useState<number | null>(null); // for phones (tap to flip)

  return (
    <section id="why" className="relative isolate scroll-mt-16 overflow-hidden bg-gradient-to-b from-ink via-[#3d2317] to-terracotta-dark py-24 text-cream">
      <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
      <div aria-hidden className="animate-blob absolute -right-20 -top-20 -z-10 h-96 w-96 rounded-full bg-ochre/15 blur-3xl" />
      <div aria-hidden className="animate-blob absolute -left-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-teal/15 blur-3xl [animation-delay:-7s]" />

      <div className="mx-auto max-w-7xl px-5">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ochre">Why ISI</p>
          <h2 className="mt-2 font-serif text-4xl md:text-5xl">
            Trusted by <span className="text-shimmer-light italic">tile makers</span>
          </h2>
          <p className="mt-3 text-sm text-cream/60">Hover or tap a card to flip it ↻</p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((card, i) => (
            <Reveal key={card.title} delay={i * 120} variant="zoom">
              <button
                type="button"
                onClick={() => setFlipped(flipped === i ? null : i)}
                aria-label={`${card.title}: ${card.back}`}
                className={`flip-card group block h-72 w-full text-left ${flipped === i ? "is-flipped" : ""}`}
              >
                <div className="flip-inner">
                  {/* Front */}
                  <div className={`flip-face flex flex-col justify-between rounded-3xl border border-sand/20 bg-gradient-to-br ${card.front} p-7 shadow-xl shadow-black/20 backdrop-blur`}>
                    <span className="animate-float inline-block text-5xl" style={{ animationDelay: `${i * -1.5}s` }}>
                      {card.emoji}
                    </span>
                    <div>
                      <p className="font-serif text-6xl leading-none">
                        {card.count > 0 ? <CountUp end={card.count} suffix={card.suffix} /> : "₹ Best"}
                      </p>
                      <p className="mt-3 font-serif text-2xl text-sand">{card.title}</p>
                    </div>
                  </div>

                  {/* Back */}
                  <div className={`flip-face flip-back flex flex-col justify-center rounded-3xl bg-gradient-to-br ${card.backBg} p-7 text-center shadow-xl shadow-black/30`}>
                    <span className="text-4xl">{card.emoji}</span>
                    <p className="mt-4 font-serif text-2xl">{card.title}</p>
                    <p className="mt-3 text-sm leading-relaxed text-cream/90">{card.back}</p>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}