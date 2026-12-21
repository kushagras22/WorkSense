import { requireOnboardedUser } from "@/lib/checkUser";
import { db } from "@/lib/prisma";
import { emptyResume, parseResume } from "@/lib/resume";
import ResumeBuilder from "./_components/resume-builder";

export const metadata = { title: "Resume builder" };
// The AI suggestions run from this page
export const maxDuration = 60;

export default async function ResumePage({ searchParams }) {
  const [user, { tab }] = await Promise.all([requireOnboardedUser(), searchParams]);
  const saved = await db.resume.findUnique({ where: { userId: user.id } });
  const contact = {
    name: user.name && user.name !== "User" ? user.name : "",
    email: user.email,
  };

  return (
    <ResumeBuilder
      initialResume={
        parseResume(saved?.content, contact) ??
        emptyResume(contact, { summary: user.bio ?? "", skills: user.skills.join(", ") })
      }
      initialTab={tab === "match" ? "match" : "edit"}
    />
  );
}
