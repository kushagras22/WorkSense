import { cn } from "@/lib/utils";

// A small label for icon-only buttons. It is only visual: the button inside
// still needs its own aria-label.
export default function Tip({ text, side = "top", className, children }) {
  return (
    <span className={cn("group/tip relative inline-flex", className)}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 transition-opacity duration-200 group-hover/tip:opacity-100 group-has-focus-visible/tip:opacity-100",
          side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
        )}
      >
        {text}
      </span>
    </span>
  );
}
