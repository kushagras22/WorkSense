import "./globals.css";
import { Figtree, Schibsted_Grotesk } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ClickSounds } from "@/components/sound";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const heading = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
});
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: { default: "WorkSense: your AI career coach", template: "%s | WorkSense" },
  description:
    "Build a resume, write cover letters, practice interviews and follow your industry, all in one place.",
};

// These CSS variables change with the theme, so Clerk's screens follow it too.
// Both the older and newer names are set, because Clerk updates its UI itself.
const clerkAppearance = {
  variables: {
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorTextOnPrimaryBackground: "var(--primary-foreground)",
    colorBackground: "var(--card)",
    colorForeground: "var(--foreground)",
    colorText: "var(--foreground)",
    colorMuted: "var(--muted)",
    colorMutedForeground: "var(--muted-foreground)",
    colorTextSecondary: "var(--muted-foreground)",
    colorNeutral: "var(--foreground)",
    colorInput: "var(--background)",
    colorInputBackground: "var(--background)",
    colorInputForeground: "var(--foreground)",
    colorInputText: "var(--foreground)",
    colorDanger: "var(--destructive)",
    borderRadius: "0.625rem",
    fontFamily: "inherit",
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <html
        lang="en"
        data-scroll-behavior="smooth"
        className={`${heading.variable} ${body.variable}`}
        suppressHydrationWarning
      >
        <body>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            {children}
            <ClickSounds />
            <Toaster position="top-center" />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
