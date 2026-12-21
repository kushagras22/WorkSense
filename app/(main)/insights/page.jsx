import { after } from "next/server";
import { Check, Minus, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import Count from "@/components/count";
import LocalDate from "@/components/local-date";
import PageHeader from "@/components/page-header";
import { requireOnboardedUser } from "@/lib/checkUser";
import { industryLabel } from "@/lib/industry";
import { ensureInsights, isInRupees, refreshInsights } from "@/lib/insights";
import SalaryChart from "./_components/salary-chart";

export const metadata = { title: "Industry insights" };
// Refreshing the insights uses the AI, which can take a while
export const maxDuration = 60;

const OUTLOOK = {
  POSITIVE: { label: "Positive", icon: TrendingUp, color: "text-success" },
  NEUTRAL: { label: "Steady", icon: Minus, color: "text-warning" },
  NEGATIVE: { label: "Negative", icon: TrendingDown, color: "text-destructive" },
};
const DEMAND = { LOW: 1, MEDIUM: 2, HIGH: 3 };

const normalize = (skill) => skill.toLowerCase().replace(/[^a-z0-9+#]/g, "");

function SkillList({ skills, owned }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {skills.map((skill) => {
        const has = owned.has(normalize(skill));
        return (
          <li
            key={skill}
            className={`shine flex items-center gap-1.5 rounded-lg border px-3 py-1.5 transition-transform duration-200 hover:scale-95 ${
              has ? "border-transparent bg-primary text-primary-foreground" : "bg-card"
            }`}
          >
            {has && <Check aria-label="You have this" className="size-4" />}
            {skill}
          </li>
        );
      })}
    </ul>
  );
}

export default async function InsightsPage() {
  const user = await requireOnboardedUser();
  const insights = await ensureInsights(user.industry);

  // Show what we have right away and update old insights in the background
  if (insights.nextUpdate < new Date()) {
    after(() => refreshInsights(user.industry));
  }

  const outlook = OUTLOOK[insights.marketOutlook];
  const OutlookIcon = outlook.icon;
  const owned = new Set(user.skills.map(normalize));
  const level = DEMAND[insights.demandLevel];

  return (
    <div className="page">
      <PageHeader
        title={industryLabel(user.industry)}
        description={
          <>
            AI estimates, updated <LocalDate date={insights.lastUpdated} />. Check current
            listings before you rely on a number.
          </>
        }
      />

      <div className="stagger grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <p className="text-muted-foreground">Market outlook</p>
          <p className="mt-2 flex items-center gap-2 font-display text-3xl font-bold">
            <OutlookIcon className={`size-7 ${outlook.color}`} />
            {outlook.label}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-muted-foreground">Industry growth</p>
          <p className="mt-2 font-display text-3xl font-bold">
            <Count text={`${insights.growthRate.toFixed(1)}%`} />
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-muted-foreground">Demand for people</p>
          <div className="mt-2 flex items-center gap-4">
            <p className="font-display text-3xl font-bold capitalize">
              {insights.demandLevel.toLowerCase()}
            </p>
            <div className="flex flex-1 gap-1" aria-hidden="true">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`h-2.5 flex-1 rounded-full ${step <= level ? "bg-primary" : "bg-secondary"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {isInRupees(insights) && <SalaryChart ranges={insights.salaryRanges} />}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl bg-secondary p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Your skills against the market</h2>
          <p className="mt-2 text-muted-foreground">
            Filled means it&apos;s in your profile.{" "}
            <Link href="/profile" className="font-medium text-primary underline underline-offset-4">
              Update my skills
            </Link>
          </p>
          <h3 className="mt-6 font-bold">Most in demand</h3>
          <SkillList skills={insights.topSkills} owned={owned} />
          <h3 className="mt-6 font-bold">Worth learning next</h3>
          <SkillList skills={insights.recommendedSkills} owned={owned} />
        </section>

        <section className="rounded-xl border bg-card p-6 sm:p-8">
          <h2 className="text-2xl font-bold">What&apos;s changing</h2>
          <ul className="mt-4 divide-y">
            {insights.keyTrends.map((trend) => (
              <li key={trend} className="py-3 text-lg">
                {trend}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
