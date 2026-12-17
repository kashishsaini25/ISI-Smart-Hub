import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { CATEGORY_SEO } from "@/lib/seo";
import { API_URL, CATEGORIES, Product, SITE_URL, productEnquiryLink, whatsappLink } from "@/lib/site";

// Refresh product data at most every 10 minutes
export const revalidate = 600;
// Only the 10 known categories exist; any other address shows "page not found"
export const dynamicParams = false;

type Props = { params: Promise<{ category: string }> };

// Build one page for each category
export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

function findCategory(slug: string) {
  const cat = CATEGORIES.find((c) => c.slug === slug);
  const seo = CATEGORY_SEO[slug];
  return cat && seo ? { cat, seo } : null;
}

// Title, description and share preview for each category page
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const found = findCategory(category);
  if (!found) return {};
  const { cat, seo } = found;
  const path = `/products/${cat.slug}`;

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Indian Silicon Industry (ISI)",
      url: path,
      title: `${seo.title} | Indian Silicon Industry (ISI)`,
      description: seo.description,
      images: [{ url: cat.cover, alt: seo.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [cat.cover],
    },
  };
}

async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Could not load products (status ${res.status})`);
  return res.json();
}

function fullUrl(path: string) {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const found = findCategory(category);
  if (!found) notFound();
  const { cat, seo } = found;

  const products = (await getProducts()).filter((p) => p.category_slug === cat.slug);
  const others = CATEGORIES.filter((c) => c.slug !== cat.slug);
  const enquiryLink = whatsappLink(`Hi ISI, I am interested in ${seo.title}. Please share designs and rates.`);

  // Breadcrumb + product list in a format Google understands
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/#categories` },
        { "@type": "ListItem", position: 3, name: seo.title, item: `${SITE_URL}/products/${cat.slug}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: seo.title,
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        ...(p.image_url ? { image: fullUrl(p.image_url) } : {}),
      })),
    },
  ];

  return (
    <>
      <Navbar hasGallery={false} />

      <main>
        {/* ---------------- Banner ---------------- */}
        <section id="top" className="relative isolate overflow-hidden text-cream">
          <Image
            src={cat.cover}
            alt={`${seo.title} by Indian Silicon Industry`}
            fill
            priority
            sizes="100vw"
            className="animate-ken-burns -z-20 object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-terracotta-dark/80 to-terracotta/40" />
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10 opacity-50" />
          <div aria-hidden className="animate-blob absolute -right-20 top-10 -z-10 h-80 w-80 rounded-full bg-ochre/30 blur-3xl" />

          <div className="mx-auto max-w-7xl px-5 py-20 md:py-28">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="animate-fade-up text-sm text-cream/70">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <a href="/" className="transition hover:text-ochre">🏠 Home</a>
                </li>
                <li aria-hidden>›</li>
                <li>
                  <a href="/#categories" className="transition hover:text-ochre">Products</a>
                </li>
                <li aria-hidden>›</li>
                <li aria-current="page" className="font-semibold text-cream">{cat.label}</li>
              </ol>
            </nav>

            <p
              className="animate-fade-up mt-8 inline-flex items-center gap-2 rounded-full border border-cream/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] backdrop-blur"
              style={{ animationDelay: "100ms" }}
            >
              <span className="text-base">{seo.emoji}</span>
              {products.length} designs
            </p>

            <h1
              className="animate-fade-up mt-5 max-w-3xl font-serif text-5xl leading-[1.05] md:text-7xl"
              style={{ animationDelay: "200ms" }}
            >
              {seo.h1}
            </h1>

            <p
              className="animate-fade-up mt-5 max-w-2xl text-lg text-cream/85"
              style={{ animationDelay: "300ms" }}
            >
              {seo.intro}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {seo.points.map((point, i) => (
                <span
                  key={point}
                  className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-cream/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur"
                  style={{ animationDelay: `${400 + i * 100}ms` }}
                >
                  <span className="text-ochre">✦</span>
                  {point}
                </span>
              ))}
            </div>

            <div className="animate-fade-up mt-9 flex flex-wrap gap-3" style={{ animationDelay: "700ms" }}>
              <a
                href={enquiryLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25D366]/30 transition hover:-translate-y-0.5"
              >
                💬 Get rates on WhatsApp
              </a>
              {products.length > 0 && (
                <a
                  href="#designs"
                  className="rounded-full border border-cream/60 px-7 py-3.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-cream hover:text-terracotta"
                >
                  See all {products.length} designs ↓
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ---------------- Designs ---------------- */}
        <section id="designs" className="scroll-mt-16 bg-gradient-to-b from-sand-light via-[#f7e3c6] to-cream py-20">
          <div className="mx-auto max-w-7xl px-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">Our collection</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">
                {cat.label} <span className="italic text-clay">designs</span>
              </h2>
              <p className="mt-3 max-w-xl text-ink/65">
                Tap “Get rate on WhatsApp” on any design. Your message will already include the design name.
              </p>
            </Reveal>

            {products.length > 0 ? (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product, i) => (
                  <Reveal key={product.id} delay={(i % 4) * 80}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/80 shadow-md shadow-terracotta/5 backdrop-blur transition duration-500 hover:-translate-y-1.5 hover:border-terracotta/30 hover:shadow-xl hover:shadow-terracotta/15">
                      <div className="relative aspect-square overflow-hidden bg-sand-light">
                        {product.image_url && (
                          <Image
                            src={product.image_url}
                            alt={`${product.name} – ${cat.label} | Indian Silicon Industry`}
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
                        <h3 className="flex-1 font-serif text-xl leading-snug">{product.name}</h3>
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
            ) : (
              <Reveal className="mt-10 rounded-3xl border border-sand bg-white/70 p-10 text-center">
                <p className="text-5xl">{seo.emoji}</p>
                <p className="mt-4 font-serif text-2xl">Photos coming soon</p>
                <p className="mx-auto mt-2 max-w-md text-ink/65">
                  We have these products available. Message us on WhatsApp to see options and get the best rate.
                </p>
                <a
                  href={enquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shine mt-6 inline-block rounded-full bg-[#25D366] px-7 py-3 text-sm font-semibold text-white"
                >
                  💬 Ask on WhatsApp
                </a>
              </Reveal>
            )}
          </div>
        </section>

        {/* ---------------- Other categories ---------------- */}
        <section className="bg-cream py-20">
          <div className="mx-auto max-w-7xl px-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">Explore more</p>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl">
                Other <span className="italic text-clay">categories</span>
              </h2>
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {others.map((other, i) => (
                <Reveal key={other.slug} delay={(i % 5) * 80} variant="zoom">
                  <a
                    href={`/products/${other.slug}`}
                    className="group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-sm ring-1 ring-sand/40 transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-terracotta/20"
                  >
                    <Image
                      src={other.cover}
                      alt={`${other.label} by Indian Silicon Industry`}
                      fill
                      sizes="(max-width: 640px) 50vw, 20vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                    <p className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 font-serif text-lg leading-tight text-cream">
                      <span className="text-base">{CATEGORY_SEO[other.slug]?.emoji}</span>
                      {other.label}
                    </p>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}