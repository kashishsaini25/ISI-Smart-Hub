import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { EMAIL, FACEBOOK_URL, INSTAGRAM_URL, PHONES, SITE_URL } from "@/lib/site";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const SITE_NAME = "Indian Silicon Industry (ISI)";
const DESCRIPTION =
  "Paver & tile moulds, 3D wall panel moulds, tile making machines, oxide colours and construction chemicals. 25+ years of trust. Get wholesale rates on WhatsApp.";
const SHARE_IMAGE = "/images/categories/3D-wall-panels.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Indian Silicon Industry (ISI) | Paver & Tile Moulds, Machines, Colours",
    template: "%s | Indian Silicon Industry (ISI)", // other pages: "Their title | Indian Silicon Industry (ISI)"
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "paver moulds",
    "tile moulds",
    "3D wall panel moulds",
    "paver tile moulds",
    "parking tile moulds",
    "ceiling tile moulds",
    "tile making machine",
    "paver block machine",
    "oxide colours for tiles",
    "iron oxide colour",
    "construction chemicals",
    "Indian Silicon Industry",
    "ISI moulds",
  ],
  alternates: { canonical: "/" },
  icons: { icon: "/images/logo/isi-logo.png", apple: "/images/logo/isi-logo.png" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_NAME,
    title: "Indian Silicon Industry (ISI) – Moulds, Machines, Colours & Chemicals",
    description:
      "Everything to start and run your paver tile business: 500+ mould designs, tile making machines, oxide colours and construction chemicals.",
    images: [{ url: SHARE_IMAGE, alt: "3D wall panels made with ISI moulds" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Indian Silicon Industry (ISI)",
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  // Filled in later, when we connect Google Search Console
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION },
  category: "business",
};

export const viewport: Viewport = {
  themeColor: "#a3472b",
};

// Business details in a format Google understands (helps the Google result and knowledge panel)
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Indian Silicon Industry",
  alternateName: "ISI",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo/isi-logo.png`,
  email: EMAIL || undefined,
  sameAs: [INSTAGRAM_URL, FACEBOOK_URL].filter(Boolean),
  contactPoint: PHONES.map((phone) => ({
    "@type": "ContactPoint",
    telephone: `+91-${phone.replace(/\s/g, "")}`,
    contactType: "sales",
    areaServed: "IN",
    availableLanguage: ["English", "Hindi"],
  })),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`}>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}