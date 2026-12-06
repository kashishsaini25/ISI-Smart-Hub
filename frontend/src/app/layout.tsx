import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Indian Silicon Industry (ISI) | Paver & Tile Moulds, Machines, Colours",
  description:
    "Paver & tile moulds, 3D wall panel moulds, paver and tile making machines, iron oxide colours and construction chemicals. 25 years of experience. Get wholesale rates on WhatsApp.",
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
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}