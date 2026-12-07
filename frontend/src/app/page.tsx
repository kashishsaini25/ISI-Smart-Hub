import Image from "next/image";
import Catalog from "@/components/Catalog";
import IntroSplash from "@/components/IntroSplash";
import Navbar from "@/components/Navbar";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import galleryImages from "@/lib/gallery.json";
import { API_URL, GENERAL_ENQUIRY_LINK, INSTAGRAM_URL, PHONES, Product } from "@/lib/site";

// Refresh product data from the backend at most every 10 minutes.
// Visitors always get a fast, ready page, even if the backend is waking up.
export const revalidate = 600;

// Mixed hero photos from different categories (change any path to swap a photo)
const HERO_IMAGES = [
  { src: "/images/categories/3D-wall-panels.jpg", alt: "3D wall panels" },
  { src: "/images/categories/moulds.jpg", alt: "Tile and paver moulds" },
  { src: "/images/categories/tile-machines.jpg", alt: "Tile making machines" },
  { src: "/images/categories/indoor-tiles.jpg", alt: "Indoor tiles" },
  { src: "/images/categories/oxide-colours.jpg", alt: "Oxide colours" },
  { src: "/images/categories/construction-chemicals.jpg", alt: "Construction chemicals" },
];

async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Could not load products (status ${res.status})`);
  return res.json();
}

const WHY_ISI = [
  { title: "25+ Years", text: "Two decades of experience serving tile and paver makers." },
  { title: "500+ Designs", text: "Paver, tile, ceiling and 3D wall panel moulds in every style." },
  { title: "Complete Setups", text: "Moulds, machines, oxide colours and chemicals from one place." },
  { title: "Wholesale Rates", text: "Quantity-based pricing. Message us for the best rate." },
];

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
        {/* Hero */}
        <section id="top" className="overflow-hidden">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
            <div className="animate-fade-up">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">
                Moulds · Machines · Colours · Chemicals
              </p>
              <h1 className="mt-4 font-serif text-5xl leading-[1.05] md:text-7xl">
                Craft surfaces
                <br />
                <span className="italic text-terracotta">that last.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg text-ink/75">
                500+ paver, tile and 3D wall panel mould designs, tile making machines, oxide
                colours and construction chemicals – everything to start and grow your tile
                business.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#categories"
                  className="rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-cream transition hover:bg-terracotta-dark"
                >
                  Explore Products
                </a>
                <a
                  href={GENERAL_ENQUIRY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-ink px-7 py-3.5 text-sm font-semibold transition hover:bg-ink hover:text-cream"
                >
                  Chat on WhatsApp
                </a>
              </div>
              <div className="mt-12 flex gap-10 border-t border-sand/60 pt-6">
                <div>
                  <p className="font-serif text-4xl text-terracotta">25+</p>
                  <p className="text-xs uppercase tracking-widest text-ink/60">Years</p>
                </div>
                <div>
                  <p className="font-serif text-4xl text-terracotta">500+</p>
                  <p className="text-xs uppercase tracking-widest text-ink/60">Designs</p>
                </div>
                <div>
                  <p className="font-serif text-4xl text-terracotta">10</p>
                  <p className="text-xs uppercase tracking-widest text-ink/60">Categories</p>
                </div>
              </div>
            </div>

            {/* Mixed photo grid: 3 columns x 2 rows, middle column shifted down */}
            <div className="grid grid-cols-3 gap-3 pb-8 animate-fade-up [animation-delay:200ms]">
              {HERO_IMAGES.map((img, i) => (
                <div
                  key={img.src}
                  className={`relative aspect-[3/4] overflow-hidden rounded-3xl shadow-lg ${
                    i % 3 === 1 ? "translate-y-8" : ""
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    priority={i < 3}
                    sizes="(max-width: 1024px) 33vw, 16vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories + Products */}
        <Catalog products={products} />

        {/* Why ISI */}
        <section id="why" className="scroll-mt-16 bg-ink py-20 text-cream">
          <div className="mx-auto max-w-7xl px-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sand">Why ISI</p>
            <h2 className="mt-2 font-serif text-4xl md:text-5xl">Trusted by tile makers</h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_ISI.map((item) => (
                <div key={item.title} className="border-t border-sand/40 pt-6">
                  <p className="font-serif text-3xl text-sand">{item.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-cream/75">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How to order */}
        <section className="mx-auto max-w-7xl px-5 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">
            How to order
          </p>
          <h2 className="mt-2 font-serif text-4xl md:text-5xl">Three simple steps</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.step} className="rounded-2xl border border-sand/60 bg-white/60 p-8">
                <p className="font-serif text-5xl text-sand">{s.step}</p>
                <p className="mt-4 font-serif text-2xl">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Gallery: shows only when photos exist */}
        {gallery.length > 0 && (
          <section id="gallery" className="scroll-mt-16 bg-white/60 py-20">
            <div className="mx-auto max-w-7xl px-5">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">
                Gallery
              </p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">Finished work</h2>
              <div className="mt-10 columns-2 gap-4 md:columns-3">
                {gallery.map((src) => (
                  <div key={src} className="mb-4 overflow-hidden rounded-2xl">
                    <Image
                      src={src}
                      alt="Finished work made with ISI moulds"
                      width={800}
                      height={1000}
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="h-auto w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact */}
        <section id="contact" className="scroll-mt-16 bg-terracotta py-20 text-cream">
          <div className="mx-auto max-w-4xl px-5 text-center">
            <h2 className="font-serif text-4xl md:text-6xl">Ready to start your tile business?</h2>
            <p className="mx-auto mt-4 max-w-xl text-cream/80">
              Tell us what you need. We will help you choose the right moulds, machines and
              colours at the best wholesale rate.
            </p>
            <a
              href={GENERAL_ENQUIRY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-cream px-8 py-4 text-sm font-semibold text-terracotta transition hover:bg-sand-light"
            >
              Chat with us on WhatsApp
            </a>
            <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm">
              {PHONES.map((phone) => (
                <a key={phone} href={`tel:+91${phone.replace(/\s/g, "")}`} className="hover:underline">
                  📞 {phone}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

            {/* Footer */}
      <footer className="bg-ink py-10 text-cream/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm md:flex-row">
          <div className="flex items-center gap-3">
            <Image src="/images/logo/isi-logo.png" alt="ISI logo" width={36} height={36} className="rounded-full" />
            <span className="font-serif text-lg text-cream">Indian Silicon Industry</span>
          </div>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-cream">
            Instagram @indian_silicon_industry
          </a>
          <div className="flex items-center gap-4">
            <p>© {new Date().getFullYear()} Indian Silicon Industry</p>
            <a href="/admin" className="text-cream/40 underline-offset-4 hover:text-cream hover:underline">
              Owner login
            </a>
          </div>
        </div>
      </footer>

      <WhatsAppFloat />
    </>
  );
}