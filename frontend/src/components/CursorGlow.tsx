"use client";

import { useEffect, useRef } from "react";

// A warm colour light that follows the mouse inside its section (computer only).
export default function CursorGlow({ color = "rgb(227 154 45 / 0.30)" }: { color?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent || window.matchMedia("(hover: none)").matches) return;

    function move(e: PointerEvent) {
      const r = parent!.getBoundingClientRect();
      el!.style.setProperty("--x", `${e.clientX - r.left}px`);
      el!.style.setProperty("--y", `${e.clientY - r.top}px`);
      el!.style.opacity = "1";
    }
    function leave() {
      el!.style.opacity = "0";
    }

    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", leave);
    return () => {
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500"
      style={{ background: `radial-gradient(520px circle at var(--x, 50%) var(--y, 50%), ${color}, transparent 60%)` }}
    />
  );
}