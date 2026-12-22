import Image from "next/image";
import Catalog from "@/components/Catalog";
import CountUp from "@/components/CountUp";
import CursorGlow from "@/components/CursorGlow";
import Footer from "@/components/Footer";
import IntroSplash from "@/components/IntroSplash";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import RotatingWord from "@/components/RotatingWord";
import TiltCard from "@/components/TiltCard";
import Wave from "@/components/Wave";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import galleryImages from "@/lib/gallery.json";
import { API_URL, EMAIL, GENERAL_ENQUIRY_LINK, PHONES, Product } from "@/lib/site";

// Refresh product data from the backend at most every 10 minutes.
// Visitors always get a fast, ready page, even if the backend is waking up.
export const revalidate = 600;

// The intro logo shows for about 1.5 seconds, so the hero animations start after it
const AFTER_INTRO = 1500;

// Mixed hero photos from different categories (change any path to swap a photo)
const HERO_IMAGES = [
  { src: "/images/categories/3D-wall-panels.jpg", alt: "3D wall panels" },
  { src: "/images/categories/moulds.jpg", alt: "Tile and paver moulds" },
  { src: "/images/categories/tile-machines.jpg", alt: "Tile making machines" },
  { src: "/images/categories/indoor-tiles.jpg", alt: "Indoor tiles" },
  { src: "/images/categories/oxide-colours.jpg", alt: "Oxide colours" },
  { src: "/images/categories/construction-chemicals.jpg", alt: "Construction chemicals" },
];

// Words that change in the big heading
const HERO_WORDS = ["paver tiles", "3D wall panels", "parking tiles", "ceiling tiles", "sandstone tiles"];

// Coloured highlight chips under the heading
const HERO_CHIPS = [
  { icon: "🧱", label: "500+ mould designs", className: "border-terracotta/30 bg-terracotta/10 text-terracotta-dark" },
  { icon: "⚙️", label: "Tile making machines", className: "border-teal/30 bg-teal/10 text-teal" },
  { icon: "🎨", label: "Oxide colours", className: "border-ochre/40 bg-ochre/15 text-ochre-dark" },
  { icon: "🧪", label: "Construction chemicals", className: "border-moss/30 bg-moss/10 text-moss" },
];

// Words that scroll in the moving strip
const MARQUEE = [
  "Paver Moulds",
  "3D Wall Panel Moulds",
  "Tile Making Machines",
  "Oxide Colours",
  "Construction Chemicals",
  "Ceiling Tiles",
  "Parking Tiles",
  "Sandstone Tiles",
];

async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Could not load products (status ${res.status})`);
  return res.json();
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

const WHY_COLORS = [
  "bg-ochre/20 text-ochre",
  "bg-clay/25 text-[#f08a62]",
  "bg-moss/25 text-[#a3cf7e]",
  "bg-teal/30 text-[#7fd1ca]",
];

const WHY_ISI = [
  {
    title: "25+ Years",
    text: "Two decades of experience serving tile and paver makers.",
    icon: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  },
  {
    title: "500+ Designs",
    text: "Paver, tile, ceiling and 3D wall panel moulds in every style.",
    icon: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
  },
  {
    title: "Complete Setups",
    text: "Moulds, machines, oxide colours and chemicals from one place.",
    icon: "m12 3-9 5 9 5 9-5-9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5",
  },
  {
    title: "Wholesale Rates",
    text: "Quantity-based pricing. Message us for the best rate.",
    icon: "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Zm5-4.5h.01",
  },
];

const STEP_COLORS = ["from-terracotta to-clay", "from-ochre-dark to-ochre", "from-teal to-moss"];

const STEPS = [
  { step: "01", title: "Choose your design", text: "Browse the collection and note the product name or design code." },
  { step: "02", title: "Message us on WhatsApp", text: "Tap “Get rate on WhatsApp” and tell us the quantity you need." },
  { step: "03", title: "Get your rate & delivery", text: "We reply with the best wholesale rate and delivery details." },
];

export default async function Home() {
  const products = await getProducts();
  const gallery: string[] = galleryImages;

  return (
    <>
      <IntroSplash />
      <Navbar hasGallery={gallery.length > 0} />

      <main>
        {/* ---------------- Hero ---------------- */}
        <section id="top" className="relative isolate overflow-hidden">
          {/* Warm moving gradient + colour glows + dot pattern */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="animate-gradient absolute inset-0 bg-gradient-to-br from-[#fbe6c8] via-peach to-[#f3b896]" />
            <div className="bg-dots absolute inset-0 opacity-60" />
            <div className="animate-blob absolute -left-24 top-10 h-96 w-96 rounded-full bg-ochre/40 blur-3xl" />
            <div className="animate-blob absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-clay/30 blur-3xl [animation-delay:-6s]" />
            <div className="animate-blob absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-teal/20 blur-3xl [animation-delay:-12s]" />
          </div>
          {/* Light that follows the mouse */}
          <CursorGlow />

          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <p
                className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-terracotta/20 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-terracotta backdrop-blur"
                style={{ animationDelay: `${AFTER_INTRO}ms` }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping-soft absolute inset-0 rounded-full bg-ochre" />
                  <span className="relative h-2 w-2 rounded-full bg-ochre" />
                </span>
                Moulds · Machines · Colours · Chemicals
              </p>

              <h1 className="mt-5 font-serif text-5xl leading-[1.05] md:text-7xl">
                <span className="animate-fade-up block" style={{ animationDelay: `${AFTER_INTRO + 150}ms` }}>
                  Make
                </span>
                <span className="animate-fade-up block min-h-[1.15em]" style={{ animationDelay: `${AFTER_INTRO + 300}ms` }}>
                  <RotatingWord
                    words={HERO_WORDS}
                    startDelay={AFTER_INTRO + 1500}
                    className="bg-gradient-to-r from-terracotta via-clay to-ochre-dark bg-clip-text pb-2 pr-3 italic text-transparent"
                  />
                </span>
                <span className="animate-fade-up block" style={{ animationDelay: `${AFTER_INTRO + 450}ms` }}>
                  that last.
                </span>
              </h1>

              <p
                className="animate-fade-up mt-5 max-w-md text-lg font-medium text-ink/80"
                style={{ animationDelay: `${AFTER_INTRO + 550}ms` }}
              >
                Everything a tile maker needs, from one trusted name.
              </p>

              <div className="mt-5 flex max-w-lg flex-wrap gap-2">
                {HERO_CHIPS.map((chip, i) => (
                  <span
                    key={chip.label}
                    className={`animate-fade-up inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold backdrop-blur transition hover:-translate-y-0.5 ${chip.className}`}
                    style={{ animationDelay: `${AFTER_INTRO + 650 + i * 100}ms` }}
                  >
                    <span aria-hidden>{chip.icon}</span>
                    {chip.label}
                  </span>
                ))}
              </div>

              <div
                className="animate-fade-up mt-8 flex flex-wrap gap-3"
                style={{ animationDelay: `${AFTER_INTRO + 1000}ms` }}
              >
                <a
                  href="#categories"
                  className="btn-shine rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-cream shadow-lg shadow-terracotta/30 transition hover:-translate-y-0.5 hover:bg-terracotta-dark"
                >
                  Explore Products
                </a>
                <a
                  href={GENERAL_ENQUIRY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shine rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25D366]/30 transition hover:-translate-y-0.5 hover:brightness-95"
                >
                  Chat on WhatsApp
                </a>
              </div>

              <div
                className="animate-fade-up mt-10 flex gap-10 border-t border-terracotta/20 pt-6"
                style={{ animationDelay: `${AFTER_INTRO + 1100}ms` }}
              >
                <div>
                  <p className="font-serif text-4xl text-terracotta">
                    <CountUp end={25} suffix="+" delay={AFTER_INTRO + 700} />
                  </p>
                  <p className="text-xs uppercase tracking-widest text-ink/70">Years</p>
                </div>
                <div>
                  <p className="font-serif text-4xl text-clay">
                    <CountUp end={500} suffix="+" delay={AFTER_INTRO + 700} />
                  </p>
                  <p className="text-xs uppercase tracking-widest text-ink/70">Designs</p>
                </div>
                <div>
                  <p className="font-serif text-4xl text-teal">
                    <CountUp end={10} delay={AFTER_INTRO + 700} />
                  </p>
                  <p className="text-xs uppercase tracking-widest text-ink/70">Categories</p>
                </div>
              </div>
            </div>

            {/* Floating photo grid: 3 columns x 2 rows, middle column shifted down */}
            <div className="relative">
              <div className="grid grid-cols-3 gap-3 pb-8">
                {HERO_IMAGES.map((img, i) => (
                  <div key={img.src} className={i % 3 === 1 ? "translate-y-8" : ""}>
                    <div className="animate-fade-up" style={{ animationDelay: `${AFTER_INTRO + 200 + i * 120}ms` }}>
                      <div className="animate-float" style={{ animationDelay: `${i * -1.3}s` }}>
                        <TiltCard className="rounded-3xl" max={12}>
                        <div className="group relative aspect-[3/4] overflow-hidden rounded-3xl shadow-xl ring-1 ring-white/60">
                          <Image
                            src={img.src}
                            alt={img.alt}
                            fill
                            priority={i < 3}
                            sizes="(max-width: 1024px) 33vw, 16vw"
                            className="animate-ken-burns object-cover"
                            style={{ animationDelay: `${i * -2.5}s` }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                          <p className="absolute bottom-3 left-3 right-3 translate-y-3 text-xs font-semibold text-cream opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                            {img.alt}
                          </p>
                        </div>
                        </TiltCard>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Floating trust badge */}
              <div
                className="animate-fade-up absolute -bottom-4 -left-3 hidden sm:block"
                style={{ animationDelay: `${AFTER_INTRO + 1000}ms` }}
              >
                <div className="animate-float flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-xl backdrop-blur [animation-delay:-3s]">
                  <Image src="/images/logo/isi-logo.png" alt="" width={36} height={36} className="rounded-full" />
                  <div className="leading-tight">
                    <p className="font-serif text-lg font-semibold">25+ years of trust</p>
                    <p className="text-xs text-ink/60">Wholesale rates on WhatsApp</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Moving strip ---------------- */}
        <section aria-label="What we sell" className="animate-gradient overflow-hidden bg-gradient-to-r from-terracotta-dark via-clay to-terracotta py-4 text-cream">
          <div className="animate-marquee flex w-max hover:[animation-play-state:paused]">
            {[...MARQUEE, ...MARQUEE].map((text, i) => (
              <span
                key={i}
                aria-hidden={i >= MARQUEE.length}
                className="flex items-center gap-8 whitespace-nowrap pr-8 font-serif text-2xl italic"
              >
                {text}
                <span className="not-italic text-peach">✦</span>
              </span>
            ))}
          </div>
        </section>

        {/* ---------------- Categories + Products ---------------- */}
        <Catalog products={products} />

        <Wave top="#0f2f2e" bottom="#f6ead9" />

        {/* ---------------- How to order ---------------- */}
        <section className="relative bg-gradient-to-b from-cream via-[#f3e4cc] to-[#e6ead8] py-24">
          <div className="mx-auto max-w-7xl px-5">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">How to order</p>
            <h2 className="mt-2 font-serif text-4xl md:text-5xl">
              Three <span className="text-shimmer italic">simple</span> steps
            </h2>
          </Reveal>

          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            {/* Dashed line joining the steps (computer only) */}
            <div aria-hidden className="absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-sand md:block" />

            {STEPS.map((s, i) => (
              <Reveal key={s.step} delay={i * 150} className="h-full">
                <div className="group relative h-full rounded-3xl border border-sand/60 bg-white/70 p-8 text-center shadow-sm backdrop-blur transition duration-500 hover:-translate-y-2 hover:shadow-xl hover:shadow-terracotta/10">
                  <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${STEP_COLORS[i]} font-serif text-2xl text-cream shadow-lg shadow-ink/20 transition duration-500 group-hover:scale-110`}>
                    {s.step}
                  </div>
                  <p className="mt-6 font-serif text-2xl">{s.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          </div>
        </section>

        <Wave top="#e6ead8" bottom="#2b1d16" flip />

        {/* ---------------- Why ISI ---------------- */}
        <section id="why" className="relative isolate scroll-mt-16 overflow-hidden bg-gradient-to-b from-ink via-[#3d2317] to-terracotta-dark py-24 text-cream">
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
          <div aria-hidden className="animate-blob absolute -right-20 -top-20 -z-10 h-96 w-96 rounded-full bg-ochre/15 blur-3xl" />

          <div className="mx-auto max-w-7xl px-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ochre">Why ISI</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">
                Trusted by <span className="text-shimmer-light italic">tile makers</span>
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_ISI.map((item, i) => (
                <Reveal key={item.title} delay={i * 120} className="h-full">
                  <div className="group h-full rounded-3xl border border-sand/20 bg-white/[0.03] p-7 transition duration-500 hover:-translate-y-2 hover:border-ochre/60 hover:bg-white/[0.07]">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-500 group-hover:rotate-6 group-hover:scale-110 ${WHY_COLORS[i]}`}>
                      <Icon d={item.icon} />
                    </div>
                    <p className="mt-6 font-serif text-3xl text-sand">{item.title}</p>
                    <p className="mt-3 text-sm leading-relaxed text-cream/75">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Gallery: shows only when photos exist ---------------- */}
        {gallery.length > 0 && (
          <section id="gallery" className="scroll-mt-16 bg-sand-light/40 py-24">
            <div className="mx-auto max-w-7xl px-5">
              <Reveal>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">Gallery</p>
                <h2 className="mt-2 font-serif text-4xl md:text-5xl">Finished work</h2>
              </Reveal>
              <div className="mt-10 columns-2 gap-4 md:columns-3">
                {gallery.map((src, i) => (
                  <Reveal key={src} delay={(i % 3) * 100} variant="zoom" className="mb-4 break-inside-avoid">
                    <div className="group overflow-hidden rounded-2xl shadow-sm">
                      <Image
                        src={src}
                        alt="Finished work made with ISI moulds"
                        width={800}
                        height={1000}
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="h-auto w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ---------------- Contact ---------------- */}
        <section id="contact" className="animate-gradient relative isolate scroll-mt-16 overflow-hidden bg-gradient-to-br from-terracotta-dark via-terracotta to-clay py-24 text-cream">
          <div aria-hidden className="bg-tiles animate-tile-pan absolute inset-0 -z-10" />
          <div aria-hidden className="animate-blob absolute -left-20 top-0 -z-10 h-80 w-80 rounded-full bg-ochre/30 blur-3xl" />
          <div aria-hidden className="animate-blob absolute -right-10 bottom-0 -z-10 h-80 w-80 rounded-full bg-ink/30 blur-3xl [animation-delay:-9s]" />

          <Reveal className="mx-auto max-w-4xl px-5 text-center">
            <h2 className="font-serif text-4xl md:text-6xl">
              Ready to start your <span className="italic text-sand-light">tile business?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-cream/80">
              Tell us what you need. We will help you choose the right moulds, machines and colours at the
              best wholesale rate.
            </p>
            <a
              href={GENERAL_ENQUIRY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine mt-8 inline-block rounded-full bg-cream px-8 py-4 text-sm font-semibold text-terracotta shadow-xl transition hover:-translate-y-0.5 hover:bg-sand-light"
            >
              Chat with us on WhatsApp
            </a>
            <div className="mt-10 flex flex-wrap justify-center gap-3 text-sm">
              {PHONES.map((phone) => (
                <a
                  key={phone}
                  href={`tel:+91${phone.replace(/\s/g, "")}`}
                  className="rounded-full border border-cream/30 bg-white/5 px-5 py-2.5 backdrop-blur transition hover:-translate-y-0.5 hover:border-cream/70 hover:bg-white/10"
                >
                  📞 {phone}
                </a>
              ))}
              {EMAIL && (
                <a
                  href={`mailto:${EMAIL}`}
                  className="rounded-full border border-cream/30 bg-white/5 px-5 py-2.5 backdrop-blur transition hover:-translate-y-0.5 hover:border-cream/70 hover:bg-white/10"
                >
                  ✉️ {EMAIL}
                </a>
              )}
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />

      <WhatsAppFloat />
    </>
  );
}