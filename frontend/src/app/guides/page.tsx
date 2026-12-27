import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides for Tile Makers",
  description:
    "Free guides from Indian Silicon Industry: how to start a paver tile business, how to choose moulds and more.",
  alternates: { canonical: "/guides" },
};

const CARD_COLORS = ["from-terracotta to-clay", "from-teal to-moss", "from-ochre-dark to-ochre"];

export default function GuidesPage() {
  return (
    <>
      <Navbar hasGallery={false} />

      <main>
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#fbe6c8] via-peach to-[#f3b896] py-20 md:py-28">
          <div aria-hidden className="bg-dots absolute inset-0 -z-10 opacity-60" />
          <div aria-hidden className="animate-blob absolute -left-24 top-10 -z-10 h-96 w-96 rounded-full bg-ochre/40 blur-3xl" />
          <div aria-hidden className="animate-blob absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-teal/20 blur-3xl [animation-delay:-8s]" />

          <div className="mx-auto max-w-7xl px-5">
            <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">📚 Free guides</p>
            <h1 className="animate-fade-up mt-3 max-w-3xl font-serif text-5xl leading-[1.05] md:text-7xl" style={{ animationDelay: "100ms" }}>
              Learn the <span className="text-shimmer italic">tile business</span>
            </h1>
            <p className="animate-fade-up mt-5 max-w-xl text-lg text-ink/75" style={{ animationDelay: "200ms" }}>
              Simple guides from 25+ years of helping tile and paver makers.
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {GUIDES.map((guide, i) => (
                <Reveal key={guide.slug} delay={i * 120} variant="zoom">
                  <TiltCard className="rounded-3xl" max={6}>
                    <a
                      href={`/guides/${guide.slug}`}
                      className="group block h-full overflow-hidden rounded-3xl bg-cream shadow-xl shadow-terracotta/10 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl"
                    >
                      <div className={`flex items-center gap-4 bg-gradient-to-r ${CARD_COLORS[i % CARD_COLORS.length]} p-6 text-cream`}>
                        <span className="animate-float text-5xl">{guide.emoji}</span>
                        <p className="text-xs font-semibold uppercase tracking-[0.25em]">⏱ {guide.readMinutes} min read</p>
                      </div>
                      <div className="p-6">
                        <h2 className="font-serif text-2xl leading-snug transition group-hover:text-terracotta">{guide.title}</h2>
                        <p className="mt-3 text-sm leading-relaxed text-ink/70">{guide.description}</p>
                        <p className="mt-5 text-sm font-semibold text-terracotta">
                          Read guide <span className="inline-block transition group-hover:translate-x-1">→</span>
                        </p>
                      </div>
                    </a>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  );
}