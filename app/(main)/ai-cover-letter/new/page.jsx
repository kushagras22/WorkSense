import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/page-header";
import { requireOnboardedUser } from "@/lib/checkUser";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export const metadata = { title: "New cover letter" };
export const maxDuration = 60;

export default async function NewCoverLetterPage() {
  await requireOnboardedUser();

  return (
    <div className="page mx-auto max-w-3xl">
      <Link
        href="/ai-cover-letter"
        className="mb-6 inline-flex items-center gap-2 font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Cover letters
      </Link>
      <PageHeader
        title="New cover letter"
        description="Your profile and resume are added for you."
      />
      <CoverLetterGenerator />
    </div>
  );
}
