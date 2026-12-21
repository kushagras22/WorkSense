import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireOnboardedUser } from "@/lib/checkUser";
import { industryLabel } from "@/lib/industry";
import Quiz from "../_components/quiz";

export const metadata = { title: "Practice quiz" };
export const maxDuration = 60;

export default async function MockInterviewPage() {
  const user = await requireOnboardedUser();

  return (
    <div className="page mx-auto max-w-3xl">
      <Link
        href="/interview"
        className="mb-6 inline-flex items-center gap-2 font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Interview practice
      </Link>
      <Quiz field={industryLabel(user.industry)} />
    </div>
  );
}
