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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-cream transition-all duration-500 ${
        leaving ? "scale-105 opacity-0" : "scale-100 opacity-100"
      }`}
    >
      {/* Soft colour glow behind the logo */}
      <div className="absolute h-[28rem] w-[28rem] rounded-full bg-ochre/20 blur-3xl" />
      <div className="absolute h-72 w-72 translate-x-24 translate-y-16 rounded-full bg-terracotta/15 blur-3xl" />

      {/* Logo with turning rings */}
      <div className="relative flex h-[200px] w-[200px] items-center justify-center">
        <div className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-sand" />
        <div className="animate-spin-fast absolute inset-3 rounded-full border-2 border-transparent border-t-terracotta border-r-ochre" />
        <Image
          src="/images/logo/isi-logo.png"
          alt=""
          width={150}
          height={150}
          priority
          className="animate-splash-logo relative rounded-full shadow-xl"
        />
      </div>

      <p className="animate-splash-text relative mt-7 font-serif text-3xl tracking-wide text-ink md:text-4xl">
        Indian Silicon Industry
      </p>
      <p className="animate-splash-text relative mt-2 text-xs uppercase tracking-[0.4em] text-terracotta">
        25 Years of Trust
      </p>

      {/* Loading line */}
      <div className="relative mt-8 h-0.5 w-44 overflow-hidden rounded-full bg-sand-light">
        <div className="animate-splash-bar h-full w-full bg-gradient-to-r from-terracotta via-clay to-ochre" />
      </div>
    </div>
  );
}