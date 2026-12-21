import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/logo";
import ThemeToggle from "@/components/theme-toggle";

const points = [
  "A resume you can download as a PDF",
  "Cover letters based on your own background",
  "Interview practice with every answer explained",
];

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden flex-col bg-band p-12 text-white lg:flex">
        <Link href="/">
          <Logo />
        </Link>
        <div className="my-auto">
          <p className="max-w-[14ch] font-display text-5xl leading-[1.05] font-bold">
            Get ready for the job you want
          </p>
          <ul className="mt-8 space-y-3 text-lg text-white/85">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <Check className="size-5 text-[#ff8465]" /> {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between px-4 lg:justify-end">
          <Link href="/" className="lg:hidden">
            <Logo />
          </Link>
          <ThemeToggle side="bottom" />
        </div>
        <main className="page flex flex-1 items-center justify-center px-4 pb-16">
          {children}
        </main>
      </div>
    </div>
  );
}
