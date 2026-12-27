import type { Metadata } from "next";
import Image from "next/image";
import CountUp from "@/components/CountUp";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { ADDRESS, ADDRESS_LINE, BRANDS, DELIVERY, YEARS } from "@/lib/business";
import { GENERAL_ENQUIRY_LINK } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us – 25+ Years of Tile Moulds & Machines",
  description:
    "Indian Silicon Industry (ISI), Jammu: 25+ years of paver and tile moulds, 3D wall panel moulds, tile machines, oxide colours and construction chemicals. Pan-India delivery.",
  alternates: { canonical: "/about" },
};

const OFFER = [
  { emoji: "🧱", title: "Moulds", text: "500+ paver, tile and ceiling designs plus 200+ 3D wall panel designs." },
  { emoji: "⚙️", title: "Tile machines", text: "Complete setups with vibration tables, colour mixers and concrete mixers." },
  { emoji: "🎨", title: "Oxide colours", text: "Red, yellow, black, brown, white and more for bright, lasting tiles." },
  { emoji: "🧪", title: "Chemicals", text: "Construction chemicals for stronger tiles and a better finish." },
];

const CARD_COLORS = ["from-terracotta to-clay", "from-teal to-moss", "from-ochre-dark to-ochre", "from-moss to-teal"];

export default function AboutPage() {
  return (
    <>
      <Navbar hasGallery={false} />

      <main>
        {/* ---------------- Banner ---------------- */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#fbe6c8] via-peach to-[#f3b896] py-20 md:py-28">
          <div aria-hidden className="bg-dots absolute inset-0 -z-10 opacity-60" />
          <div aria-hidden className="animate-blob absolute -left-24 top-10 -z-10 h-96 w-96 rounded-full bg-ochre/40 blur-3xl" />
          <div aria-hidden className="animate-blob absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-teal/20 blur-3xl [animation-delay:-8s]" />

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">👋 About us</p>
              <h1 className="animate-fade-up mt-3 font-serif text-5xl leading-[1.05] md:text-7xl" style={{ animationDelay: "100ms" }}>
                {YEARS} years of helping <span className="text-shimmer italic">tile makers</span>
              </h1>
              <p className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-ink/75" style={{ animationDelay: "200ms" }}>
                Indian Silicon Industry (ISI) supplies everything needed to make paver tiles, wall tiles and 3D wall
                panels: moulds, tile making machines, oxide colours and construction chemicals. From our main office
                and factory in Jammu, we deliver across India.
              </p>
              <p className="animate-fade-up mt-4 max-w-xl text-sm text-ink/60" style={{ animationDelay: "300ms" }}>
                We do not sell ready-made tiles. We help you make your own.
              </p>
            </div>
            <Reveal variant="zoom">
              <TiltCard className="mx-auto w-fit rounded-full" max={14}>
                <Image
                  src="/images/logo/isi-logo.png"
                  alt="Indian Silicon Industry (ISI) logo"
                  width={300}
                  height={300}
                  priority
                  className="animate-float rounded-full shadow-2xl ring-8 ring-white/60"
                />
              </TiltCard>
            </Reveal>
          </div>
        </section>

        {/* ---------------- Numbers ---------------- */}
        <section className="animate-gradient bg-gradient-to-r from-terracotta-dark via-clay to-terracotta py-12 text-cream">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-5 text-center md:grid-cols-4">
            {[
              { end: 25, suffix: "+", label: "Years" },
              { end: 500, suffix: "+", label: "Mould designs" },
              { end: 200, suffix: "+", label: "3D panel designs" },
              { end: 10, suffix: "", label: "Categories" },
            ].map((n) => (
              <div key={n.label}>
                <p className="font-serif text-5xl">
                  <CountUp end={n.end} suffix={n.suffix} />
                </p>
                <p className="mt-1 text-xs uppercase tracking-widest text-cream/75">{n.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- What we offer ---------------- */}
        <section className="bg-gradient-to-b from-cream via-[#f4e4cc] to-cream py-20">
          <div className="mx-auto max-w-7xl px-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">What we offer</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">
                One place for your <span className="text-shimmer italic">whole setup</span>
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {OFFER.map((item, i) => (
                <Reveal key={item.title} delay={i * 120} variant="zoom" className="h-full">
                  <TiltCard className="h-full rounded-3xl" max={8}>
                    <div className="h-full overflow-hidden rounded-3xl bg-white/80 shadow-lg">
                      <div className={`bg-gradient-to-r ${CARD_COLORS[i]} p-5 text-5xl`}>
                        <span className="animate-float inline-block" style={{ animationDelay: `${i * -1.2}s` }}>{item.emoji}</span>
                      </div>
                      <div className="p-6">
                        <p className="font-serif text-2xl">{item.title}</p>
                        <p className="mt-2 text-sm leading-relaxed text-ink/70">{item.text}</p>
                      </div>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Brands ---------------- */}
        <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#123f3d] via-teal to-[#0f2f2e] py-20 text-cream">
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
          <div className="mx-auto max-w-7xl px-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ochre">Brands we deal in</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">
                Trusted <span className="text-shimmer-light italic">brands</span>
              </h2>
            </Reveal>
            <div className="mt-10 flex flex-wrap gap-4">
              {BRANDS.map((brand, i) => (
                <Reveal key={brand.name} delay={i * 90} variant="zoom">
                  <div className="rounded-2xl border border-white/20 bg-white/10 px-6 py-4 backdrop-blur transition hover:-translate-y-1 hover:border-ochre">
                    <p className="font-serif text-2xl">{brand.name}</p>
                    <p className="text-xs uppercase tracking-widest text-cream/60">{brand.what}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Hindi ---------------- */}
        <section lang="hi" className="bg-cream py-20">
          <Reveal className="mx-auto max-w-3xl px-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">🇮🇳 हमारे बारे में</p>
            <h2 className="mt-2 font-serif text-4xl">25 साल से ज़्यादा का भरोसा</h2>
            <p className="mt-5 leading-relaxed text-ink/80">
              इंडियन सिलिकॉन इंडस्ट्री (ISI), जम्मू, टाइल और पेवर ब्लॉक बनाने वालों के लिए पूरा सामान देती है – पेवर
              टाइल मोल्ड, 3D वॉल पैनल मोल्ड, टाइल बनाने की मशीन, ऑक्साइड कलर और कंस्ट्रक्शन केमिकल। हम पूरे भारत में
              डिलीवरी करते हैं। रेट और डिज़ाइन के लिए हमें WhatsApp पर मैसेज करें।
            </p>
          </Reveal>
        </section>

        {/* ---------------- Visit / contact ---------------- */}
        <section className="animate-gradient relative isolate overflow-hidden bg-gradient-to-br from-terracotta-dark via-terracotta to-clay py-20 text-cream">
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
          <Reveal className="mx-auto max-w-3xl px-5 text-center">
            <p className="text-4xl">📍</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-sand-light">{ADDRESS.label}</p>
            <p className="mt-2 font-serif text-3xl">{ADDRESS_LINE}</p>
            <p className="mt-3 text-sm text-cream/80">🚚 {DELIVERY}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href={GENERAL_ENQUIRY_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-terracotta transition hover:-translate-y-0.5"
              >
                💬 Chat on WhatsApp
              </a>
              <a href="/contact" className="rounded-full border border-cream/60 px-7 py-3.5 text-sm font-semibold transition hover:bg-cream hover:text-terracotta">
                All contact details →
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  );
}