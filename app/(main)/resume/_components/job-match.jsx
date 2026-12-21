"use client";

import { useState } from "react";
import { Check, Plus, ScanSearch } from "lucide-react";
import { matchResumeToJob } from "@/actions/resume";
import Count from "@/components/count";
import Field from "@/components/field";
import Thinking from "@/components/thinking";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import useFetch from "@/hooks/use-fetch";

const MIN_LENGTH = 40;
const CIRCUMFERENCE = 2 * Math.PI * 42;

function Keywords({ title, words, icon: Icon, className }) {
  if (!words.length) return null;
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {words.map((word) => (
          <li key={word} className={`shine flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-transform duration-200 hover:scale-95 ${className}`}>
            <Icon className="size-4" /> {word}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function JobMatch({ resume, result, onResult }) {
  const [job, setJob] = useState("");
  const { loading, run } = useFetch(
    matchResumeToJob,
    "The check didn't finish. Please try again in a moment."
  );

  const check = async (event) => {
    event.preventDefault();
    const match = await run({ resume, jobDescription: job });
    if (match) onResult(match);
  };

  if (loading) {
    return (
      <Thinking
        title="Comparing your resume with the job"
        messages={["Reading the job description", "Looking for matching keywords", "Writing suggestions"]}
        className="rounded-xl border"
      />
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={check} className="space-y-4">
        <Field
          id="job"
          label="Job description"
          hint="Paste the whole advert, including the requirements."
        >
          <Textarea id="job" className="max-h-80 min-h-44" maxLength={15000} value={job} onChange={(e) => setJob(e.target.value)} />
        </Field>
        <Button type="submit" disabled={job.trim().length < MIN_LENGTH}>
          <ScanSearch /> Check my match
        </Button>
      </form>

      {result && (
        <div className="page space-y-6 rounded-xl border bg-card p-6">
          <div className="flex items-center gap-5">
            <svg viewBox="0 0 100 100" className="size-24 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--secondary)" strokeWidth="11" />
              <circle
                className="score-ring"
                cx="50" cy="50" r="42" fill="none" stroke="var(--primary)" strokeWidth="11" strokeLinecap="round"
                strokeDasharray={`${(CIRCUMFERENCE * result.score) / 100} ${CIRCUMFERENCE}`}
              />
            </svg>
            <div>
              <p className="font-display text-4xl font-bold">
                <Count text={`${result.score}%`} />
              </p>
              <p className="text-muted-foreground">
                match, by AI estimate. Employers use their own systems.
              </p>
            </div>
          </div>
          <Keywords title="Found in your resume" words={result.matched} icon={Check} className="bg-primary text-primary-foreground" />
          <Keywords title="Missing" words={result.missing} icon={Plus} className="border" />
          <div>
            <h3 className="font-bold">What to change</h3>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {result.suggestions.map((suggestion) => (
                <li key={suggestion}>{suggestion}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Only add a keyword if it&apos;s true for you.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
