import { Logo } from "./logo";
import SectionLink from "./section-link";

export default function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p className="text-muted-foreground">
          Made by{" "}
          <a
            className="font-medium text-foreground underline-offset-4 hover:underline"
            href="https://www.kushagrasahu.me/"
            target="_blank"
            rel="noreferrer"
          >
            Kushagra
          </a>
        </p>
        <nav aria-label="Footer" className="flex gap-6 font-medium text-muted-foreground">
          <SectionLink id="features" className="transition-colors hover:text-foreground">
            Features
          </SectionLink>
          <a
            href="https://github.com/kushagras22/WorkSense"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
