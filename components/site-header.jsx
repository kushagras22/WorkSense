"use client";

import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import SectionLink from "./section-link";
import { SoundToggle } from "./sound";
import ThemeToggle from "./theme-toggle";

const LINKS = [
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "faq", label: "FAQ" },
];

export default function SiteHeader() {
  return (
    <header className="vt-nav sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link href="/" aria-label="WorkSense home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-8 md:flex">
          {LINKS.map(({ id, label }) => (
            <SectionLink
              key={id}
              id={id}
              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
            </SectionLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <SoundToggle side="bottom" className="hidden sm:inline-flex" />
          <ThemeToggle side="bottom" />
          <SignedOut>
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild className="max-[359px]:px-3">
              <Link href="/sign-up">Get started</Link>
            </Button>
          </SignedOut>
          <SignedIn>
            <Button asChild className="max-[359px]:px-3">
              <Link href="/dashboard">Open app</Link>
            </Button>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
