import Link from "next/link";
import {
  ArrowRight,
  Check,
  Circle,
  FileText,
  Mail,
  MessagesSquare,
  ScanSearch,
} from "lucide-react";
import Count from "@/components/count";
import LocalDate from "@/components/local-date";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireOnboardedUser } from "@/lib/checkUser";
import { industryLabel } from "@/lib/industry";
import { db } from "@/lib/prisma";
import { parseResume, resumeChecklist } from "@/lib/resume";

export const metadata = { title: "Overview" };

export default async function OverviewPage() {
  const user = await requireOnboardedUser();
  const where = { userId: user.id };

  const [savedResume, letterCount, latestLetter, quizzes] = await Promise.all([
    db.resume.findUnique({ where }),
    db.coverLetter.count({ where }),
    db.coverLetter.findFirst({
      where,
      orderBy: { updatedAt: "desc" },
      select: { id: true, jobTitle: true, companyName: true, updatedAt: true },
    }),
    db.assessment.aggregate({ where, _count: true, _avg: { quizScore: true } }),
  ]);

  const checklist = resumeChecklist(parseResume(savedResume?.content));
  const done = checklist.filter((item) => item.done).length;
  const percent = (done / checklist.length) * 100;
  const firstName = user.name && user.name !== "User" ? user.name.split(" ")[0] : null;

  const next =
    done < checklist.length
      ? {
          icon: FileText,
          title: savedResume ? "Finish your resume" : "Build your resume",
          text: savedResume
            ? `Still to add: ${checklist
                .filter((item) => !item.done)
                .map((item) => item.label.toLowerCase())
                .join(", ")}.`
            : "Everything else works better with one. Your cover letters will use it too.",
          href: "/resume",
          action: savedResume ? "Continue" : "Start my resume",
        }
      : quizzes._count === 0
        ? {
            icon: MessagesSquare,
            title: "Try your first practice quiz",
            text: "Multiple-choice questions for your field, each one explained.",
            href: "/interview/mock",
            action: "Start a quiz",
          }
        : {
            icon: ScanSearch,
            title: "Check your resume against a job",
            text: "Paste a job description to see which keywords are missing.",
            href: "/resume?tab=match",
            action: "Check a job",
          };
  const NextIcon = next.icon;

  return (
    <div className="page">
      <PageHeader
        title={firstName ? `Hello, ${firstName}` : "Hello"}
        description={`Your job search in ${industryLabel(user.industry)}.`}
      />

      <div className="stagger lift-group grid gap-4 lg:grid-cols-3">
        <section className="flex flex-col justify-between gap-8 rounded-xl bg-band p-6 text-white sm:p-8 lg:col-span-2">
          <div>
            <NextIcon className="size-8 text-[#ff8465]" />
            <h2 className="mt-5 text-2xl font-bold sm:text-3xl">{next.title}</h2>
            <p className="mt-2 max-w-[50ch] text-white/80">{next.text}</p>
          </div>
          <Button asChild size="lg" variant="coral" className="w-fit">
            <Link href={next.href}>
              {next.action} <ArrowRight />
            </Link>
          </Button>
        </section>

        <section className="rounded-xl border bg-card p-6">
          <h2 className="text-lg font-bold">Resume progress</h2>
          <p className="mt-1 mb-3 text-sm text-muted-foreground">
            <Count text={String(done)} /> of {checklist.length} sections filled in
          </p>
          <Progress value={percent} aria-label="Resume progress" />
          <ul className="mt-5 space-y-2.5">
            {checklist.map((item) => (
              <li key={item.label} className="flex items-center gap-2.5">
                {item.done ? (
                  <Check aria-label="Done" className="size-5 text-success" />
                ) : (
                  <Circle aria-label="To do" className="size-5 text-muted-foreground" />
                )}
                <span className={item.done ? "" : "text-muted-foreground"}>{item.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <Link
          href="/ai-cover-letter"
          className="lift group relative rounded-xl border bg-card p-6"
        >
          <Mail className="size-6 text-primary" />
          <p className="mt-4 font-display text-4xl font-bold">
            <Count text={String(letterCount)} />
          </p>
          <p className="font-medium">{letterCount === 1 ? "cover letter" : "cover letters"}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            {latestLetter ? (
              <>
                Latest: {latestLetter.jobTitle} at {latestLetter.companyName},{" "}
                <LocalDate date={latestLetter.updatedAt} pattern="d MMM" />
              </>
            ) : (
              "Paste a job description to write your first."
            )}
          </p>
        </Link>

        <Link
          href="/interview"
          className="lift group relative rounded-xl border bg-card p-6"
        >
          <MessagesSquare className="size-6 text-primary" />
          <p className="mt-4 font-display text-4xl font-bold">
            <Count text={quizzes._count ? `${Math.round(quizzes._avg.quizScore)}%` : "0"} />
          </p>
          <p className="font-medium">
            {quizzes._count ? "average quiz score" : "quizzes taken"}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {quizzes._count
              ? `From ${quizzes._count} ${quizzes._count === 1 ? "quiz" : "quizzes"}.`
              : "Practice before the real interview."}
          </p>
        </Link>

        <Link
          href="/insights"
          className="lift group relative flex flex-col rounded-xl border bg-secondary p-6"
        >
          <h2 className="text-lg font-bold">What employers want now</h2>
          <p className="mt-2 text-muted-foreground">
            See pay, demand and trends, and how your skills compare.
          </p>
          <span className="mt-auto flex items-center gap-2 pt-4 font-semibold text-primary">
            Open insights
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </div>
  );
}
