"use client";

import { useLayoutEffect, useRef } from "react";
import { CountUp } from "countup.js";

// Counts up to the number inside a text such as "86%" or "₹12.5 L" when it
// first comes into view. The real text always stays in the page: it holds the
// space, so nothing moves, and it is what screen readers get.
export default function Count({ text }) {
  const real = useRef(null);
  const moving = useRef(null);

  useLayoutEffect(() => {
    const [number] = text.match(/-?\d[\d,]*(\.\d+)?/) ?? [];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!number || calm) return;

    const [prefix, suffix] = text.split(number);
    const shown = real.current;
    const overlay = moving.current;
    const showReal = () => {
      shown.style.opacity = "";
      overlay.textContent = "";
    };

    const counter = new CountUp(overlay, Number(number.replaceAll(",", "")), {
      startVal: 0,
      duration: 1.6,
      decimalPlaces: number.split(".")[1]?.length ?? 0,
      useIndianSeparators: true,
      prefix,
      suffix,
      onCompleteCallback: showReal,
    });
    if (counter.error) return;

    shown.style.opacity = "0";
    counter.printValue(0);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      counter.start();
    });
    observer.observe(shown);

    return () => {
      observer.disconnect();
      counter.reset();
      showReal();
    };
  }, [text]);

  return (
    <span className="relative inline-block whitespace-nowrap tabular-nums">
      <span ref={real}>{text}</span>
      <span ref={moving} aria-hidden="true" className="absolute inset-0" />
    </span>
  );
}
