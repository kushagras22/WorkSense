import Link from "next/link";
import { Plus } from "lucide-react";
import Count from "@/components/count";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/lib/checkUser";
import { db } from "@/lib/prisma";
import PerformanceChart from "./_components/performance-chart";
import QuizList from "./_components/quiz-list";

export const metadata = { title: "Interview practice" };

export default async function InterviewPage() {
  const user = await requireOnboardedUser();
  // Newest first
  const quizzes = await db.assessment.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  if (!quizzes.length) {
    return (
      <div className="page">
        <PageHeader title="Interview practice" />
        <div className="rounded-xl bg-band p-8 text-white sm:p-12">
          <h2 className="max-w-[22ch] text-3xl font-bold">
            Find your weak spots before the interviewer does
          </h2>
          <p className="mt-3 max-w-[50ch] text-white/80">
            Answer questions about your field, see why each answer is right, and get a tip on
            what to study next.
          </p>
          <Button asChild size="lg" variant="coral" className="mt-8">
            <Link href="/interview/mock">Take my first quiz</Link>
          </Button>
        </div>
      </div>
    );
  }

  const average = quizzes.reduce((sum, quiz) => sum + quiz.quizScore, 0) / quizzes.length;
  const stats = [
    { label: "Latest score", value: `${Math.round(quizzes[0].quizScore)}%` },
    { label: "Average score", value: `${Math.round(average)}%` },
    {
      label: "Questions answered",
      value: quizzes.reduce((sum, quiz) => sum + quiz.questions.length, 0),
    },
  ];

  return (
    <div className="page">
      <PageHeader title="Interview practice">
        <Button asChild>
          <Link href="/interview/mock">
            <Plus /> New quiz
          </Link>
        </Button>
      </PageHeader>
      <dl className="stagger grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="rounded-xl border bg-card p-6">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-2 font-display text-4xl font-bold">
              <Count text={String(value)} />
            </dd>
          </div>
        ))}
      </dl>
      {quizzes.length > 1 && (
        <PerformanceChart
          points={quizzes
            .slice(0, 20)
            .reverse()
            .map(({ id, quizScore, createdAt, category }) => ({ id, quizScore, createdAt, category }))}
        />
      )}
      <QuizList quizzes={quizzes} />
    </div>
  );
}
