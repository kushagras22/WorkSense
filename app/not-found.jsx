import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="page flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <LogoMark className="size-16" />
      <h1 className="text-4xl font-bold">This page doesn&apos;t exist</h1>
      <p className="max-w-[45ch] text-muted-foreground">
        The link may be old or mistyped.
      </p>
      <div className="mt-2 flex gap-3">
        <Button asChild>
          <Link href="/dashboard">Go to overview</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Home page</Link>
        </Button>
      </div>
    </main>
  );
}
