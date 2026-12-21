"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { getUserOrThrow } from "@/lib/checkUser";
import { generateText } from "@/lib/gemini";
import { industryLabel } from "@/lib/industry";
import { parseResume, resumeToText } from "@/lib/resume";
import { coverLetterSchema } from "@/app/lib/schema";

const refresh = () => {
  revalidatePath("/ai-cover-letter", "layout");
  revalidatePath("/dashboard");
};

export async function generateCoverLetter(input) {
  const user = await getUserOrThrow();
  const data = coverLetterSchema.parse(input);
  const saved = await db.resume.findUnique({ where: { userId: user.id } });
  const resume = parseResume(saved?.content);

  const content = await generateText(`
    Write a cover letter for the ${data.jobTitle} position at ${data.companyName}.

    About the candidate:
    - Name: ${resume?.contact.name || user.name}
    - Industry: ${industryLabel(user.industry)}
    - Years of experience: ${user.experience ?? "not given"}
    - Skills: ${user.skills?.join(", ") || "not given"}
    - Background: ${user.bio || "not given"}
    ${resume ? `- Resume:\n"""\n${resumeToText(resume)}\n"""` : ""}

    Job description:
    """
    ${data.jobDescription}
    """

    Requirements:
    1. Use a ${data.tone.toLowerCase()} tone and at most 350 words.
    2. Use only facts given above. Never invent employers, numbers or achievements.
    3. Where a specific example would help but none is given, add a short placeholder in [square brackets].
    4. Connect the candidate's background to what this job needs.
    5. Start with the greeting and end with a sign-off and the candidate's name. Leave out postal addresses and the date.
    6. Return only the letter, in paragraphs separated by blank lines.
  `);

  const letter = await db.coverLetter.create({
    data: {
      content,
      jobDescription: data.jobDescription,
      companyName: data.companyName,
      jobTitle: data.jobTitle,
      userId: user.id,
    },
  });

  refresh();
  return { id: letter.id };
}

export async function updateCoverLetter(id, content) {
  const user = await getUserOrThrow();
  await db.coverLetter.update({
    where: { id: z.string().parse(id), userId: user.id },
    data: { content: z.string().max(20000).parse(content) },
  });
  refresh();
  return { success: true };
}

export async function deleteCoverLetter(id) {
  const user = await getUserOrThrow();
  await db.coverLetter.delete({
    where: { id: z.string().parse(id), userId: user.id },
  });
  refresh();
  return { success: true };
}
