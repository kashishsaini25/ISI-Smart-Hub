import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProductGrid from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { idFromSlug, productPath, productSlug } from "@/lib/product-url";
import { CATEGORY_SEO } from "@/lib/seo";
import { API_URL, CATEGORIES, Product, SITE_URL, productEnquiryLink } from "@/lib/site";

// Pages are made the first time someone opens them, then refreshed every 10 minutes
export const revalidate = 600;

type Props = { params: Promise<{ category: string; product: string }> };

// No pages are built in advance (so a sleeping backend can never break the build)
export function generateStaticParams() {
  return [];
}

async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Could not load products (status ${res.status})`);
  return res.json();
}

async function findProduct(categorySlug: string, slug: string) {
  const cat = CATEGORIES.find((c) => c.slug === categorySlug);
  const id = idFromSlug(slug);
  if (!cat || !id) return null;
  const all = await getProducts();
  const product = all.find((p) => p.id === id && p.category_slug === cat.slug);
  if (!product) return null;
  const related = all.filter((p) => p.category_slug === cat.slug && p.id !== product.id).slice(0, 8);
  return { cat, product, related };
}

function fullUrl(path: string) {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

function describe(product: Product, categoryLabel: string) {
  if (product.description) return product.description;
  const code = product.code ? ` (design ${product.code})` : "";
  const size = product.size ? ` Size: ${product.size}.` : "";
  return `${product.name}${code} from Indian Silicon Industry's ${categoryLabel} range.${size} Message us on WhatsApp for the best wholesale rate.`;
}

// Title, description and share preview for each product page
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, product: slug } = await params;
  const found = await findProduct(category, slug);
  if (!found) return {};
  const { cat, product } = found;
  const path = productPath(product) ?? `/products/${cat.slug}`;
  const title = product.code ? `${product.name} (${product.code})` : product.name;
  const description = describe(product, cat.label);

  return {
    title: `${title} – ${CATEGORY_SEO[cat.slug]?.title ?? cat.label}`,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Indian Silicon Industry (ISI)",
      url: path,
      title: `${title} | Indian Silicon Industry (ISI)`,
      description,
      images: [{ url: product.image_url ?? cat.cover, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [product.image_url ?? cat.cover],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { category, product: slug } = await params;
  const found = await findProduct(category, slug);
  if (!found) notFound();
  const { cat, product, related } = found;

  // If the name changed, send old addresses to the new one
  if (slug !== productSlug(product)) permanentRedirect(productPath(product)!);

  const seo = CATEGORY_SEO[cat.slug];
  const path = productPath(product)!;
  const description = describe(product, cat.label);

  // Product + breadcrumb in a format Google understands (no price, rates stay private)
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      ...(product.code ? { sku: product.code, mpn: product.code } : {}),
      ...(product.image_url ? { image: fullUrl(product.image_url) } : {}),
      description,
      category: cat.label,
      brand: { "@type": "Brand", name: "Indian Silicon Industry (ISI)" },
      url: fullUrl(path),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: seo?.title ?? cat.label, item: `${SITE_URL}/products/${cat.slug}` },
        { "@type": "ListItem", position: 3, name: product.name, item: fullUrl(path) },
      ],
    },
  ];

  return (
    <>
      <Navbar hasGallery={false} />

      <main>
        {/* ---------------- Product ---------------- */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#123f3d] via-teal to-[#0f2f2e] text-cream">
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
          <div aria-hidden className="animate-blob absolute -left-24 top-10 -z-10 h-96 w-96 rounded-full bg-ochre/20 blur-3xl" />
          <div aria-hidden className="animate-blob absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-clay/25 blur-3xl [animation-delay:-8s]" />

          <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="animate-fade-up text-sm text-cream/70">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <a href="/" className="transition hover:text-ochre">🏠 Home</a>
                </li>
                <li aria-hidden>›</li>
                <li>
                  <a href={`/products/${cat.slug}`} className="transition hover:text-ochre">{cat.label}</a>
                </li>
                <li aria-hidden>›</li>
                <li aria-current="page" className="font-semibold text-cream">{product.name}</li>
              </ol>
            </nav>

            <div className="mt-10 grid items-center gap-12 lg:grid-cols-2">
              {/* Photo on a turning 3D stand */}
              <div className="relative mx-auto w-full max-w-md">
                <div
                  aria-hidden
                  className="animate-spin-slow absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 opacity-60"
                  style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgb(227 154 45 / 0.28) 30deg, transparent 60deg, transparent 180deg, rgb(247 207 166 / 0.2) 210deg, transparent 240deg)" }}
                />
                <div className="animate-spin-reveal">
                  <div className="animate-turntable">
                    <div className="relative aspect-square overflow-hidden rounded-3xl bg-sand-light shadow-2xl shadow-black/50 ring-4 ring-white/25">
                      {product.image_url && (
                        <Image
                          src={product.image_url}
                          alt={`${product.name} – ${cat.label} | Indian Silicon Industry`}
                          fill
                          priority
                          sizes="(max-width: 1024px) 90vw, 448px"
                          className="object-cover"
                        />
                      )}
                      <span aria-hidden className="viewer-shine" />
                    </div>
                  </div>
                </div>
                <div aria-hidden className="animate-floor-shadow mx-auto mt-8 h-5 w-3/4 rounded-[50%] bg-black/45 blur-md" />
              </div>

              {/* Details */}
              <div>
                <p className="animate-fade-up text-xs font-bold uppercase tracking-[0.3em] text-ochre" style={{ animationDelay: "200ms" }}>
                  {seo?.emoji} {cat.label}
                </p>
                <h1 className="animate-fade-up mt-3 font-serif text-5xl leading-[1.05] md:text-6xl" style={{ animationDelay: "300ms" }}>
                  {product.name}
                </h1>

                <div className="animate-fade-up mt-6 flex flex-wrap gap-2" style={{ animationDelay: "400ms" }}>
                  {product.code && (
                    <span className="rounded-full border border-cream/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">🏷️ Design {product.code}</span>
                  )}
                  {product.size && (
                    <span className="rounded-full border border-cream/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">📏 {product.size}</span>
                  )}
                  <span className="rounded-full border border-cream/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">📦 Sold per {product.unit}</span>
                </div>

                <p className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-cream/85" style={{ animationDelay: "500ms" }}>
                  {description}
                </p>

                <div className="animate-fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "600ms" }}>
                  <a
                    href={productEnquiryLink(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shine rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25D366]/30 transition hover:-translate-y-0.5"
                  >
                    💬 Get rate on WhatsApp
                  </a>
                  <a
                    href={`/products/${cat.slug}`}
                    className="rounded-full border border-cream/60 px-7 py-3.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-cream hover:text-teal"
                  >
                    ← All {cat.label}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- More from this category ---------------- */}
        {related.length > 0 && (
          <section className="bg-gradient-to-b from-sand-light via-[#f7e3c6] to-cream py-20">
            <div className="mx-auto max-w-7xl px-5">
              <Reveal>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">You may also like</p>
                <h2 className="mt-2 font-serif text-4xl md:text-5xl">
                  More <span className="text-shimmer italic">{cat.label}</span>
                </h2>
              </Reveal>
              <ProductGrid products={related} className="mt-10" />
            </div>
          </section>
        )}
      </main>

      <Footer />
      <WhatsAppFloat />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}