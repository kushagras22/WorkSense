import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Count from "@/components/count";
import HeroSection from "@/components/hero";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { features } from "./data/features";
import { howItWorks } from "./data/howitworks";
import { industries } from "./data/industries";
import { faqs } from "./data/faqs";

const specializations = industries.reduce(
  (total, industry) => total + industry.subIndustries.length,
  0
);

const facts = [
  { value: industries.length, label: "industries" },
  { value: specializations, label: "specializations" },
  { value: 3, label: "resume templates" },
  { value: 3, label: "kinds of interview quiz" },
];

const rewrites = [
  {
    before: "Responsible for social media",
    after: "Managed the company's social media accounts, growing followers by [X%]",
  },
  {
    before: "Helped customers with problems",
    after: "Resolved [number] customer problems a week across [channels]",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />

        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">Four tools for one job search</h2>
          <div className="lift-group mt-10 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description, href, wide }) => (
              <Link
                key={title}
                href={href}
                className={cn(
                  "reveal lift group relative flex flex-col rounded-xl border p-6 sm:p-8",
                  wide ? "bg-secondary md:col-span-2" : "bg-card"
                )}
              >
                <Icon className="size-8 text-primary transition-transform duration-500 group-hover:scale-110" />
                <h3 className="mt-6 flex items-center gap-2 text-2xl font-bold">
                  {title}
                  <ArrowRight className="size-5 text-primary transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-rotate-45" />
                </h3>
                <p className="mt-2 max-w-[52ch] text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-muted">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-3xl font-bold sm:text-4xl">Say what you actually did</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              The AI is told not to invent facts. Where a number would help, it
              leaves a placeholder for you.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {rewrites.map(({ before, after }) => (
                <div key={before} className="reveal rounded-xl border bg-card p-6 sm:p-8">
                  <p className="text-sm font-medium text-muted-foreground">You write</p>
                  <p className="mt-1 text-lg text-muted-foreground">{before}</p>
                  <p className="mt-6 text-sm font-semibold text-primary">WorkSense suggests</p>
                  <p className="mt-1 text-lg font-medium">{after}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {howItWorks.map((step, index) => (
              <li key={step.title} className="reveal border-t-2 border-primary pt-5">
                <p className="font-display text-4xl font-bold text-coral">{index + 1}</p>
                <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
          <dl className="mt-16 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {facts.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-display text-5xl font-bold">
                  <Count text={String(value)} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="faq" className="border-t">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_2fr]">
            <h2 className="text-3xl font-bold sm:text-4xl">Common questions</h2>
            <Accordion type="single" collapsible>
              {faqs.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="bg-band text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between">
            <h2 className="max-w-[18ch] text-3xl font-bold sm:text-4xl">
              Start with the resume. The rest follows.
            </h2>
            <Button asChild size="lg" variant="coral">
              <Link href="/resume">
                Build my resume <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
