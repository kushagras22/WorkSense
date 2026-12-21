import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import Count from "@/components/count";
import SectionLink from "@/components/section-link";
import { Button } from "@/components/ui/button";

const SCORE = 86;
const CIRCUMFERENCE = 2 * Math.PI * 34;

// A sample of the product itself, drawn in HTML so it stays sharp and loads fast
function ProductPicture() {
  return (
    <div className="relative mx-auto w-full max-w-xl pt-8 pb-12 sm:px-8" aria-hidden="true">
      <div className="rounded-lg bg-white p-6 text-[#1a2626] shadow-2xl sm:p-8">
        <p className="font-display text-2xl font-bold">Asha Verma</p>
        <p className="text-sm font-semibold text-[#0b5351]">Frontend developer</p>
        <p className="mt-1 text-xs text-[#5a6b69]">asha@example.com · Pune</p>
        <p className="mt-5 border-b border-[#0b5351]/30 pb-1 text-sm font-semibold text-[#0b5351]">
          Work experience
        </p>
        <div className="mt-3 flex justify-between gap-3 text-sm font-semibold">
          <span>Frontend developer, Larkfield</span>
          <span className="shrink-0 text-xs font-normal text-[#5a6b69]">2023 – Present</span>
        </div>
        <ul className="mt-2 space-y-2 text-sm leading-snug">
          <li className="text-[#6f7f7d] line-through">Worked on the checkout page</li>
          <li
            className="grow-x rounded bg-[#d8efe9] px-2 py-1.5"
            style={{ animationDelay: "700ms" }}
          >
            Rebuilt the checkout in React, cutting load time by 40%
          </li>
          <li>Mentored two junior developers through their first releases</li>
        </ul>
        <p className="mt-5 border-b border-[#0b5351]/30 pb-1 text-sm font-semibold text-[#0b5351]">
          Skills
        </p>
        <p className="mt-2 pb-8 text-sm">React, TypeScript, Next.js, Testing Library, Figma</p>
      </div>

      <div className="float absolute top-0 right-0 flex items-center gap-3 rounded-xl bg-[#ff8465] p-3 pr-5 text-[#2a0d05] shadow-xl">
        <svg viewBox="0 0 80 80" className="size-12 -rotate-90 sm:size-16">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#2a0d05" strokeOpacity=".18" strokeWidth="9" />
          <circle
            className="score-ring"
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="#2a0d05"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${(CIRCUMFERENCE * SCORE) / 100} ${CIRCUMFERENCE}`}
          />
        </svg>
        <div>
          <p className="font-display text-2xl leading-none font-bold"><Count text={`${SCORE}%`} /></p>
          <p className="text-sm font-medium">job match</p>
        </div>
      </div>

      <div
        className="float absolute bottom-0 left-0 space-y-1.5 rounded-xl bg-[#062b2a] p-4 text-sm font-medium text-white shadow-xl"
        style={{ animationDelay: "-3s" }}
      >
        <p className="flex items-center gap-2">
          <Check className="size-4 text-[#7ddbc9]" /> TypeScript found
        </p>
        <p className="flex items-center gap-2">
          <Plus className="size-4 text-[#ff8465]" /> Add accessibility
        </p>
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="overflow-hidden bg-band text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="stagger">
          <h1 className="text-4xl leading-[1.05] font-bold sm:text-5xl lg:text-6xl">
            Get ready for the job you want
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg text-white/80">
            Build a resume that matches the job, write the cover letter and
            practice for the interview. WorkSense keeps it all in one place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="coral">
              <Link href="/dashboard">
                Get started <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="text-white hover:bg-white/10 hover:text-white dark:hover:bg-white/10"
            >
              <SectionLink id="features">See the tools</SectionLink>
            </Button>
          </div>
        </div>
        <div className="page" style={{ animationDelay: "150ms" }}>
          <ProductPicture />
        </div>
      </div>
    </section>
  );
}
