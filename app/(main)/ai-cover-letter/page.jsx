import Link from "next/link";
import { Plus } from "lucide-react";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/lib/checkUser";
import { db } from "@/lib/prisma";
import CoverLetterList from "./_components/cover-letter-list";

export const metadata = { title: "Cover letters" };

export default async function CoverLetterPage() {
  const user = await requireOnboardedUser();
  const letters = await db.coverLetter.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, jobTitle: true, companyName: true, jobDescription: true, createdAt: true },
  });

  return (
    <div className="page">
      <PageHeader
        title="Cover letters"
        description="One for each job, written from your profile and resume."
      >
        {letters.length > 0 && (
          <Button asChild>
            <Link href="/ai-cover-letter/new">
              <Plus /> New letter
            </Link>
          </Button>
        )}
      </PageHeader>
      <CoverLetterList letters={letters} />
    </div>
  );
}
