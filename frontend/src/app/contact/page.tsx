import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { ADDRESS, ADDRESS_LINE, DELIVERY, MAPS_LINK, MAP_EMBED } from "@/lib/business";
import { EMAIL, GENERAL_ENQUIRY_LINK, INSTAGRAM_URL, PHONES, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us – Indian Silicon Industry, Jammu",
  description:
    "Contact Indian Silicon Industry (ISI): main office and factory on Akhnoor Road, Jammu. Call or WhatsApp for wholesale rates on moulds, machines, oxide colours and chemicals.",
  alternates: { canonical: "/contact" },
};

const CARDS = [
  { emoji: "💬", title: "WhatsApp", text: "Fastest way to get rates", href: GENERAL_ENQUIRY_LINK, color: "from-[#25D366] to-[#128C7E]" },
  { emoji: "✉️", title: "Email", text: EMAIL, href: `mailto:${EMAIL}`, color: "from-terracotta to-clay" },
  { emoji: "📸", title: "Instagram", text: "@indian_silicon_industry", href: INSTAGRAM_URL, color: "from-[#f58529] via-[#dd2a7b] to-[#8134af]" },
];

export default function ContactPage() {
  // Business details for Google (shows up for "near me" and map searches)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Indian Silicon Industry (ISI)",
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo/isi-logo.png`,
    image: `${SITE_URL}/images/logo/isi-logo.png`,
    email: EMAIL,
    telephone: PHONES.map((p) => `+91 ${p}`),
    address: {
      "@type": "PostalAddress",
      streetAddress: ADDRESS.street,
      addressLocality: ADDRESS.city,
      addressRegion: ADDRESS.region,
      ...(ADDRESS.postalCode ? { postalCode: ADDRESS.postalCode } : {}),
      addressCountry: ADDRESS.country,
    },
    areaServed: "IN",
    hasMap: MAPS_LINK,
  };

  return (
    <>
      <Navbar hasGallery={false} />

      <main>
        {/* ---------------- Banner ---------------- */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-ink via-[#3d2317] to-terracotta-dark py-20 text-cream md:py-24">
          <div aria-hidden className="bg-tiles absolute inset-0 -z-10" />
          <div aria-hidden className="animate-blob absolute -right-20 top-0 -z-10 h-96 w-96 rounded-full bg-ochre/20 blur-3xl" />
          <div className="mx-auto max-w-7xl px-5">
            <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.3em] text-ochre">📞 Contact us</p>
            <h1 className="animate-fade-up mt-3 max-w-3xl font-serif text-5xl leading-[1.05] md:text-7xl" style={{ animationDelay: "100ms" }}>
              Let&apos;s plan your <span className="text-shimmer-light italic">tile setup</span>
            </h1>
            <p className="animate-fade-up mt-5 max-w-xl text-lg text-cream/80" style={{ animationDelay: "200ms" }}>
              Send us the design code and quantity, and we will reply with the best wholesale rate. 🚚 {DELIVERY}.
            </p>
          </div>
        </section>

        {/* ---------------- Address + map ---------------- */}
        <section className="bg-gradient-to-b from-cream via-[#f4e4cc] to-cream py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-2">
            <Reveal className="flex flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">📍 {ADDRESS.label}</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight">{ADDRESS_LINE}</h2>
              <a
                href={MAPS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine mt-6 w-fit rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-cream shadow-lg shadow-terracotta/30 transition hover:-translate-y-0.5"
              >
                🗺️ Open in Google Maps
              </a>

              <p className="mt-10 text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">📞 Call us</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {PHONES.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:+91${phone.replace(/\s/g, "")}`}
                    className="rounded-full border border-sand bg-white/80 px-5 py-2.5 font-semibold transition hover:-translate-y-0.5 hover:border-terracotta hover:text-terracotta"
                  >
                    +91 {phone}
                  </a>
                ))}
              </div>
            </Reveal>

            <Reveal variant="zoom">
              <div className="overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/70">
                <iframe
                  title="Map to Indian Silicon Industry"
                  src={MAP_EMBED}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-96 w-full border-0"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------- Other ways ---------------- */}
        <section className="bg-cream pb-20">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 md:grid-cols-3">
            {CARDS.map((card, i) => (
              <Reveal key={card.title} delay={i * 120} variant="zoom">
                <a
                  href={card.href}
                  target={card.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className={`group block rounded-3xl bg-gradient-to-br ${card.color} p-7 text-white shadow-xl transition duration-500 hover:-translate-y-2 hover:shadow-2xl`}
                >
                  <span className="inline-block text-5xl transition duration-500 group-hover:rotate-12 group-hover:scale-110">{card.emoji}</span>
                  <p className="mt-4 font-serif text-3xl">{card.title}</p>
                  <p className="mt-1 break-all text-sm text-white/85">{card.text}</p>
                </a>
              </Reveal>
            ))}
          </div>

          {/* Hindi */}
          <Reveal className="mx-auto mt-16 max-w-3xl px-5 text-center">
            <p lang="hi" className="leading-relaxed text-ink/75">
              📍 हमारा मुख्य ऑफिस और फैक्ट्री: नगबनी, मछलियां, अखनूर रोड, जम्मू – 181206। मोल्ड, टाइल मशीन, ऑक्साइड कलर और
              केमिकल के होलसेल रेट के लिए कॉल या WhatsApp करें। पूरे भारत में डिलीवरी।
            </p>
          </Reveal>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}