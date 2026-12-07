import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Owner Panel | Indian Silicon Industry",
  robots: { index: false, follow: false }, // keep admin pages out of Google
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-cream">{children}</div>;
}