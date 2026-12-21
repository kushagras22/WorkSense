"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  FileText,
  LayoutDashboard,
  LineChart,
  Loader2,
  Mail,
  MessagesSquare,
  UserRound,
} from "lucide-react";
import { Logo } from "./logo";
import LogoutButton from "./logout-button";
import { SoundToggle } from "./sound";
import ThemeToggle from "./theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", short: "Home", icon: LayoutDashboard },
  { href: "/insights", label: "Industry insights", short: "Insights", icon: LineChart },
  { href: "/resume", label: "Resume builder", short: "Resume", icon: FileText },
  { href: "/ai-cover-letter", label: "Cover letters", short: "Letters", icon: Mail },
  { href: "/interview", label: "Interview practice", short: "Practice", icon: MessagesSquare },
];

// Swaps the icon for a spinner from the click until the new page shows
function NavIcon({ icon: Icon }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <Loader2 className="size-5 shrink-0 animate-spin" />
  ) : (
    <Icon className="size-5 shrink-0" />
  );
}

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  const sideLink = ({ href, label, icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={isActive(href) ? "page" : undefined}
      className={cn(
        "shine flex h-11 items-center gap-3 rounded-lg px-3 font-medium transition-all duration-200 hover:scale-[0.98] active:scale-95",
        isActive(href)
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <NavIcon icon={icon} />
      {label}
    </Link>
  );

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-muted/60 p-4 lg:flex">
        <Link href="/" className="mb-8 px-2 pt-2">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
          {NAV.map(sideLink)}
        </nav>
        {sideLink({ href: "/profile", label: "Career profile", icon: UserRound })}
        <LogoutButton
          variant="ghost"
          className="mt-1 h-11 justify-start gap-3 px-3 text-base font-medium text-muted-foreground [&_svg]:size-5!"
        />
        <div className="mt-4 flex items-center justify-between border-t pt-4 pl-2">
          <UserButton />
          <div className="flex">
            <SoundToggle />
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur lg:hidden">
        <Link href="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <SoundToggle side="bottom" className="max-[359px]:hidden" />
          <ThemeToggle side="bottom" />
          <Link
            href="/profile"
            aria-label="Career profile"
            className="flex size-10 items-center justify-center rounded-lg hover:bg-accent"
          >
            <NavIcon icon={UserRound} />
          </Link>
          <UserButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-8 pb-28 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV.map(({ href, short, icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-all duration-200 active:scale-90",
              isActive(href) ? "text-primary" : "text-muted-foreground"
            )}
          >
            <NavIcon icon={icon} />
            {short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
