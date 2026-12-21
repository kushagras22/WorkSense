import Link from "next/link";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "@/components/logo";
import ProfileForm from "@/components/profile-form";
import ThemeToggle from "@/components/theme-toggle";
import { checkUser } from "@/lib/checkUser";

export const metadata = { title: "Set up your profile" };
// Writing insights for a new industry uses the AI, which can take a while
export const maxDuration = 60;

export default async function OnboardingPage() {
  const user = await checkUser();
  if (!user) redirect("/sign-in");
  if (user.industry) redirect("/dashboard");

  return (
    <div className="min-h-dvh">
      <header className="flex h-16 items-center justify-between border-b px-4 sm:px-6">
        <Link href="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle side="bottom" />
          <UserButton />
        </div>
      </header>
      <main className="page mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold sm:text-4xl">What do you do?</h1>
        <p className="mt-2 mb-8 text-muted-foreground">
          This shapes your insights, quizzes and cover letters. You can change it later.
        </p>
        <ProfileForm
          submitLabel="Finish setup"
          next="/dashboard"
          defaultValues={{ industry: "", subIndustry: "", experience: "", skills: "", bio: "" }}
        />
      </main>
    </div>
  );
}
