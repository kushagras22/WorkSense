"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { getUserOrThrow } from "@/lib/checkUser";
import { generateJSON, generateText } from "@/lib/gemini";
import { industryLabel } from "@/lib/industry";
import { resumeSchema, resumeToText } from "@/lib/resume";

export async function saveResume(resume) {
  const user = await getUserOrThrow();
  const content = JSON.stringify(resumeSchema.parse(resume));

  await db.resume.upsert({
    where: { userId: user.id },
    update: { content },
    create: { userId: user.id, content },
  });

  revalidatePath("/dashboard");
  return { success: true };
}

const improveSchema = z.object({
  current: z.string().trim().min(1).max(5000),
  type: z.enum(["summary", "experience", "education", "projects"]),
});

export async function improveWithAI(input) {
  const user = await getUserOrThrow();
  const { current, type } = improveSchema.parse(input);
  const isSummary = type === "summary";

  return generateText(`
    As an expert resume writer, improve this ${isSummary ? "professional summary" : `${type} description`} for a ${industryLabel(user.industry)} professional.

    Current text:
    """
    ${current}
    """

    Requirements:
    1. Keep every fact exactly as given. Never invent employers, tools, numbers or results.
    2. Start with strong action verbs and focus on achievements.
    3. Where a number would make it stronger but none is given, add a placeholder such as [X%].
    4. ${isSummary ? "Write one paragraph of 2 to 4 sentences." : "Write 2 to 4 short bullet points, one per line, each starting with '- '."}

    Return only the improved text, with no headings, markdown bold or explanations.
  `);
}

const matchSchema = z.object({
  score: z.number().transform((n) => Math.round(Math.min(100, Math.max(0, n)))),
  matched: z.array(z.string()),
  missing: z.array(z.string()),
  suggestions: z.array(z.string()),
});

export async function matchResumeToJob({ resume, jobDescription }) {
  await getUserOrThrow();
  const text = resumeToText(resumeSchema.parse(resume));
  const job = z.string().trim().min(40).max(15000).parse(jobDescription);

  return matchSchema.parse(
    await generateJSON(`
      Compare this resume with this job description the way a recruiter using an applicant tracking system would.

      RESUME:
      """
      ${text}
      """

      JOB DESCRIPTION:
      """
      ${job}
      """

      Return JSON only:
      {
        "score": number from 0 to 100 for how well the resume covers the job's requirements,
        "matched": up to 12 important keywords from the job that the resume clearly shows,
        "missing": up to 12 important keywords from the job that the resume does not show,
        "suggestions": 3 to 5 short, specific edits to this resume, never suggesting to claim skills the person may not have
      }
    `)
  );
}
