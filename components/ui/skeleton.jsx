import { cn } from "@/lib/utils";

export function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn("skeleton h-4 w-full", className)} />;
}
