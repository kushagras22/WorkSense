"use client";

import { useEffect, useRef, useState } from "react";
import LocalDate from "@/components/local-date";

const HEIGHT = 240;
const PAD = { top: 24, right: 24, bottom: 12, left: 44 };

export default function PerformanceChart({ points }) {
  const box = useRef(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState(points.length - 1);

  // Draw at the real width, so text and dots never stretch
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const x = (index) =>
    PAD.left + (index / (points.length - 1)) * (width - PAD.left - PAD.right);
  const y = (score) => PAD.top + (1 - score / 100) * (HEIGHT - PAD.top - PAD.bottom);
  const selected = points[Math.min(active, points.length - 1)];

  const pick = (event) => {
    const left = event.clientX - box.current.getBoundingClientRect().left;
    const ratio = (left - PAD.left) / (width - PAD.left - PAD.right);
    const index = Math.round(ratio * (points.length - 1));
    setActive(Math.max(0, Math.min(points.length - 1, index)));
  };

  return (
    <section className="mt-4 rounded-xl border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold">Your scores over time</h2>
        <p className="text-muted-foreground">
          <span className="font-bold text-foreground">{Math.round(selected.quizScore)}%</span>{" "}
          {selected.category}, <LocalDate date={selected.createdAt} />
        </p>
      </div>
      <div ref={box} className="mt-4" onPointerMove={pick} onPointerDown={pick}>
        <svg
          width="100%"
          height={HEIGHT}
          role="img"
          aria-label={`Scores from oldest to newest: ${points.map((p) => `${Math.round(p.quizScore)}%`).join(", ")}`}
        >
          {[0, 50, 100].map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--border)" />
              <text x={PAD.left - 10} y={y(tick) + 4} textAnchor="end" fontSize="13" fill="var(--muted-foreground)">
                {tick}%
              </text>
            </g>
          ))}
          <line x1={x(points.indexOf(selected))} x2={x(points.indexOf(selected))} y1={PAD.top} y2={HEIGHT - PAD.bottom} stroke="var(--input)" />
          <polyline
            points={points.map((point, index) => `${x(index)},${y(point.quizScore)}`).join(" ")}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {points.map((point, index) => (
            <circle
              key={point.id}
              cx={x(index)}
              cy={y(point.quizScore)}
              r={point === selected ? 7 : 4.5}
              fill="var(--primary)"
              stroke="var(--card)"
              strokeWidth="2"
              className="transition-[r] duration-150"
            />
          ))}
        </svg>
      </div>
    </section>
  );
}
