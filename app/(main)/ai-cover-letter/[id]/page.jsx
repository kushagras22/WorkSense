import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireOnboardedUser } from "@/lib/checkUser";
import { db } from "@/lib/prisma";
import LetterEditor from "../_components/letter-editor";

export const metadata = { title: "Cover letter" };

export default async function CoverLetterDetailPage({ params }) {
  const [user, { id }] = await Promise.all([requireOnboardedUser(), params]);
  const letter = await db.coverLetter.findUnique({ where: { id, userId: user.id } });
  if (!letter) notFound();

  return (
    <div className="page">
      <Link
        href="/ai-cover-letter"
        className="mb-6 inline-flex items-center gap-2 font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Cover letters
      </Link>
      <LetterEditor
        id={letter.id}
        title={`${letter.jobTitle} at ${letter.companyName}`}
        initialContent={letter.content}
      />
    </div>
  );
}
