"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { withViewTransition } from "@/lib/view-transition";

// A link to a section of the home page. Long jumps fade between the two places
// instead of scrolling past everything in the middle.
export default function SectionLink({ id, children, ...props }) {
  const pathname = usePathname();

  const jump = (event) => {
    const section = pathname === "/" && document.getElementById(id);
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!section || newTab) return;
    if (Math.abs(section.getBoundingClientRect().top) < 1.25 * window.innerHeight) return;

    event.preventDefault();
    withViewTransition("section", () => section.scrollIntoView({ behavior: "instant" }));
    window.history.pushState(null, "", `/#${id}`);
  };

  return (
    <Link href={`/#${id}`} onClick={jump} {...props}>
      {children}
    </Link>
  );
}
