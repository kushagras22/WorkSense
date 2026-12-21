import { cn } from "@/lib/utils";

// A "W" whose last stroke keeps climbing towards a goal.
export function LogoMark({ className, animated = false }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8 shrink-0", animated && "mark-draw", className)}
    >
      <rect width="32" height="32" rx="8" fill="#0b5351" />
      <path
        d="M6.5 12.5 11 23l5-9.5 5 9.5 4.2-11"
        pathLength="100"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.6" cy="7" r="2.5" fill="#ff8465" />
    </svg>
  );
}

export function Logo({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight">
        WorkSense
      </span>
    </span>
  );
}
