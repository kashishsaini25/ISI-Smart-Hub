import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Indian Silicon Industry (ISI) | Paver & Tile Moulds, Machines, Colours",
  description:
    "Paver & tile moulds, 3D wall panel moulds, paver and tile making machines, iron oxide colours and construction chemicals. 25 years of experience. Get wholesale rates on WhatsApp.",
  icons: { icon: "/images/logo/isi-logo.png" },
  openGraph: {
    title: "Indian Silicon Industry (ISI)",
    description:
      "Moulds, tile & paver machines, oxide colours and chemicals – everything to start and run your paver tile business.",
    siteName: "Indian Silicon Industry (ISI)",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}