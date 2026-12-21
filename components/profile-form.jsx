"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { updateUser } from "@/actions/user";
import { industries } from "@/app/data/industries";
import { onboardingSchema } from "@/app/lib/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Field from "@/components/field";
import Thinking from "@/components/thinking";
import useFetch from "@/hooks/use-fetch";
import { toIndustryKey } from "@/lib/industry";

const MESSAGES = [
  "Saving your details",
  "Looking at pay and demand in your field",
  "Picking out the skills that matter",
  "Almost there",
];

export default function ProfileForm({ defaultValues, submitLabel, next }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const { loading, run } = useFetch(
    updateUser,
    "Your profile wasn't saved. Please try again."
  );
  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(onboardingSchema), defaultValues });

  const industry = industries.find((item) => item.id === watch("industry"));

  const onSubmit = async ({ industry, subIndustry, experience, bio, skills }) => {
    const saved = await run({
      industry: toIndustryKey(industry, subIndustry),
      experience,
      bio,
      skills,
    });
    if (!saved) return;
    toast.success("Profile saved");
    if (next) {
      setLeaving(true);
      router.push(next);
    }
  };

  const busy = loading || leaving;

  return (
    <>
      {busy && <Thinking title="Setting things up for you" messages={MESSAGES} />}
      {/* Kept mounted while saving, so nothing typed is lost if it fails */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={busy ? "hidden" : "space-y-6"}
        noValidate
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="industry" label="Industry" error={errors.industry}>
            <Controller
              name="industry"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    // Radix can report an empty value while its options load
                    if (!value) return;
                    field.onChange(value);
                    setValue("subIndustry", "");
                  }}
                >
                  <SelectTrigger id="industry" aria-invalid={!!errors.industry}>
                    <SelectValue placeholder="Choose an industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>

          <Field id="subIndustry" label="Specialization" error={errors.subIndustry}>
            <Controller
              name="subIndustry"
              control={control}
              render={({ field }) => (
                <Select
                  key={industry?.id}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={!industry}
                >
                  <SelectTrigger id="subIndustry" aria-invalid={!!errors.subIndustry}>
                    <SelectValue
                      placeholder={industry ? "Choose a specialization" : "Choose an industry first"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {industry?.subIndustries.map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </div>

        <Field id="experience" label="Years of experience" error={errors.experience}>
          <Input
            id="experience"
            type="number"
            inputMode="numeric"
            min="0"
            max="50"
            placeholder="0 if you're just starting"
            aria-invalid={!!errors.experience}
            {...register("experience")}
          />
        </Field>

        <Field id="skills" label="Skills" hint="Separate skills with commas." error={errors.skills}>
          <Input id="skills" placeholder="Python, Excel, project planning" {...register("skills")} />
        </Field>

        <Field
          id="bio"
          label="About you (optional)"
          hint="A few sentences on your background. The AI uses this in letters and quizzes."
          error={errors.bio}
        >
          <Textarea id="bio" className="min-h-28" aria-invalid={!!errors.bio} {...register("bio")} />
        </Field>

        <Button type="submit" size="lg" className="w-full sm:w-auto">
          {submitLabel}
        </Button>
      </form>
    </>
  );
}
