"use client";

import { useEffect, useState } from "react";

type RotatingWordProps = {
  words: string[];
  interval?: number; // ms each word stays
  startDelay?: number; // ms before the first change
  className?: string;
};

// Shows one word at a time and slides in the next one
export default function RotatingWord({ words, interval = 2400, startDelay = 0, className = "" }: RotatingWordProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      timer = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    }, startDelay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [words.length, interval, startDelay]);

  return (
    <span className="inline-block">
      <span key={index} className={`animate-word-in inline-block ${className}`}>
        {words[index]}
      </span>
    </span>
  );
}