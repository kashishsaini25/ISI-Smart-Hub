"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function IntroSplash() {
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    // Runs on every visit and every reload
    const startFade = setTimeout(() => setLeaving(true), 1500);
    const remove = setTimeout(() => setShow(false), 2100);
    return () => {
      clearTimeout(startFade);
      clearTimeout(remove);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-cream transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      <Image
        src="/images/logo/isi-logo.png"
        alt=""
        width={150}
        height={150}
        priority
        className="animate-splash-logo rounded-full shadow-lg"
      />
      <p className="animate-splash-text mt-6 font-serif text-3xl tracking-wide text-ink md:text-4xl">
        Indian Silicon Industry
      </p>
      <p className="animate-splash-text mt-2 text-xs uppercase tracking-[0.4em] text-terracotta">
        25 Years of Trust
      </p>
    </div>
  );
}