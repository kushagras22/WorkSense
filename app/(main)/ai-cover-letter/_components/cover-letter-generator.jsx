"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import { generateCoverLetter } from "@/actions/cover-letter";
import { coverLetterSchema } from "@/app/lib/schema";
import Field from "@/components/field";
import Thinking from "@/components/thinking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import useFetch from "@/hooks/use-fetch";

const TONES = ["Professional", "Warm", "Direct"];
const MESSAGES = [
  "Reading the job description",
  "Finding what matches your background",
  "Writing your first draft",
  "Polishing the wording",
];

export default function CoverLetterGenerator() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const { loading, run } = useFetch(
    generateCoverLetter,
    "The letter couldn't be written. Please try again in a moment."
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
    defaultValues: { companyName: "", jobTitle: "", jobDescription: "", tone: "Professional" },
  });

  const onSubmit = async (data) => {
    const letter = await run(data);
    if (!letter) return;
    setLeaving(true);
    router.push(`/ai-cover-letter/${letter.id}`);
  };

  const busy = loading || leaving;

  return (
    <>
      {busy && <Thinking title="Writing your letter" messages={MESSAGES} />}
      {/* Kept mounted while writing, so nothing typed is lost if it fails */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={busy ? "hidden" : "space-y-6"}
        noValidate
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="jobTitle" label="Job title" error={errors.jobTitle}>
            <Input id="jobTitle" aria-invalid={!!errors.jobTitle} {...register("jobTitle")} />
          </Field>
          <Field id="companyName" label="Company" error={errors.companyName}>
            <Input id="companyName" aria-invalid={!!errors.companyName} {...register("companyName")} />
          </Field>
        </div>
        <Field
          id="jobDescription"
          label="Job description"
          hint="Paste the whole advert for the best result."
          error={errors.jobDescription}
        >
          <Textarea
            id="jobDescription"
            className="max-h-96 min-h-48"
            aria-invalid={!!errors.jobDescription}
            {...register("jobDescription")}
          />
        </Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Tone</legend>
          <div className="flex flex-wrap gap-2">
            {TONES.map((tone) => (
              <label
                key={tone}
                className="shine cursor-pointer rounded-lg border-2 px-4 py-2 font-medium transition-all duration-200 hover:scale-95 active:scale-90 hover:border-input has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
              >
                <input type="radio" value={tone} className="sr-only" {...register("tone")} />
                {tone}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" size="lg">
          <Sparkles /> Write my letter
        </Button>
      </form>
    </>
  );
}
