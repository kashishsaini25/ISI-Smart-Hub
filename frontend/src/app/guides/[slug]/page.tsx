import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { GUIDES, findGuide } from "@/lib/guides";
import { GENERAL_ENQUIRY_LINK, SITE_URL } from "@/lib/site";

// Only the guides in lib/guides.ts exist
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return {};
  const path = `/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      locale: "en_IN",
      siteName: "Indian Silicon Industry (ISI)",
      url: path,
      title: guide.title,
      description: guide.description,
      images: [{ url: "/images/categories/moulds.jpg", alt: guide.title }],
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  const others = GUIDES.filter((g) => g.slug !== guide.slug);

  // Article + breadcrumb in a format Google understands
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      dateModified: guide.updated,
      author: { "@type": "Organization", name: "Indian Silicon Industry (ISI)", url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: "Indian Silicon Industry (ISI)",
        logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo/isi-logo.png` },
      },
      mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: `${SITE_URL}/guides/${guide.slug}` },
      ],
    },
  ];

  return (
    <>
      <Navbar hasGallery={false} />

      <main>
        {/* ---------------- Banner ---------------- */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-ink via-[#3d2317] to-terracotta-dark py-16 text-cream md:py-24">
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
          <div aria-hidden className="animate-blob absolute -right-20 top-0 -z-10 h-96 w-96 rounded-full bg-ochre/20 blur-3xl" />

          <div className="mx-auto max-w-4xl px-5">
            <nav aria-label="Breadcrumb" className="animate-fade-up text-sm text-cream/70">
              <ol className="flex flex-wrap items-center gap-2">
                <li><a href="/" className="transition hover:text-ochre">🏠 Home</a></li>
                <li aria-hidden>›</li>
                <li><a href="/guides" className="transition hover:text-ochre">Guides</a></li>
              </ol>
            </nav>
            <p className="animate-fade-up mt-8 text-6xl" style={{ animationDelay: "100ms" }}>{guide.emoji}</p>
            <h1 className="animate-fade-up mt-4 font-serif text-4xl leading-tight md:text-6xl" style={{ animationDelay: "200ms" }}>
              {guide.title}
            </h1>
            <p className="animate-fade-up mt-5 text-sm text-cream/60" style={{ animationDelay: "300ms" }}>
              ⏱ {guide.readMinutes} min read · Updated {guide.updated}
            </p>
          </div>
        </section>

        {/* ---------------- Article ---------------- */}
        <section className="bg-gradient-to-b from-cream via-[#f7e9d5] to-cream py-16">
          <article className="mx-auto max-w-3xl px-5">
            <Reveal>
              <p className="text-lg leading-relaxed text-ink/80">{guide.intro}</p>
            </Reveal>

            {/* Contents */}
            <Reveal className="mt-10 rounded-3xl border border-sand bg-white/70 p-6 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">📋 In this guide</p>
              <ol className="mt-3 space-y-1.5 text-sm">
                {guide.sections.map((s, i) => (
                  <li key={s.heading}>
                    <a href={`#part-${i + 1}`} className="text-ink/75 transition hover:text-terracotta">{s.heading}</a>
                  </li>
                ))}
              </ol>
            </Reveal>

            {guide.sections.map((section, i) => (
              <Reveal key={section.heading} className="mt-12">
                <h2 id={`part-${i + 1}`} className="scroll-mt-24 font-serif text-3xl text-ink">{section.heading}</h2>
                {section.paragraphs?.map((p) => (
                  <p key={p} className="mt-4 leading-relaxed text-ink/80">{p}</p>
                ))}
                {section.bullets && (
                  <ul className="mt-4 space-y-2.5">
                    {section.bullets.map((b) => (
                      <li key={b} className="flex gap-3 leading-relaxed text-ink/80">
                        <span className="mt-1 text-ochre-dark">✦</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            ))}

            {/* Related products */}
            <Reveal className="mt-14">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">🛒 Products for this</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {guide.related.map((r) => (
                  <a
                    key={r.href}
                    href={r.href}
                    className="rounded-full border border-terracotta/30 bg-terracotta/10 px-4 py-2 text-sm font-semibold text-terracotta-dark transition hover:-translate-y-0.5 hover:bg-terracotta hover:text-cream"
                  >
                    {r.label} →
                  </a>
                ))}
              </div>
            </Reveal>

            {/* Call to action */}
            <Reveal variant="zoom" className="mt-14">
              <div className="animate-gradient rounded-3xl bg-gradient-to-br from-terracotta-dark via-terracotta to-clay p-8 text-center text-cream shadow-xl">
                <p className="text-4xl">💬</p>
                <p className="mt-3 font-serif text-3xl">Have a question about your setup?</p>
                <p className="mx-auto mt-2 max-w-md text-sm text-cream/85">
                  Tell us what you want to make. We will help you choose the right moulds, machines and colours.
                </p>
                <a
                  href={GENERAL_ENQUIRY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shine mt-6 inline-block rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-terracotta transition hover:-translate-y-0.5"
                >
                  Chat with us on WhatsApp
                </a>
              </div>
            </Reveal>

            {/* Other guides */}
            {others.length > 0 && (
              <Reveal className="mt-14">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">📚 Read next</p>
                {others.map((g) => (
                  <a
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    className="group mt-4 flex items-center gap-4 rounded-2xl border border-sand bg-white/70 p-5 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <span className="text-4xl">{g.emoji}</span>
                    <span className="font-serif text-xl transition group-hover:text-terracotta">{g.title} →</span>
                  </a>
                ))}
              </Reveal>
            )}
          </article>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}