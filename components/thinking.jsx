"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "./logo";

// Shown while the AI works. The messages move forward and stop on the last one.
export default function Thinking({ title, messages, className = "" }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((i) => Math.min(i + 1, messages.length - 1)),
      2400
    );
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div
      role="status"
      className={`fade-in flex flex-col items-center justify-center gap-4 px-6 py-16 text-center ${className}`}
    >
      <LogoMark animated className="size-14" />
      <div>
        <p className="font-display text-xl font-bold">{title}</p>
        <p key={index} className="fade-in mt-1 text-muted-foreground">
          {messages[index]}
        </p>
      </div>
    </div>
  );
}
