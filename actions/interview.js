"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { getUserOrThrow } from "@/lib/checkUser";
import { generateJSON, generateText } from "@/lib/gemini";
import { industryLabel } from "@/lib/industry";

const CATEGORIES = {
  Technical: "technical interview questions about the skills and tools of the job",
  Behavioral:
    "behavioral and situational interview questions, where the options are ways to respond and one is clearly the strongest",
  Industry: "questions about the industry: its trends, terms, regulations and business",
};

const optionsSchema = z.object({
  category: z.enum(Object.keys(CATEGORIES)).default("Technical"),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Intermediate"),
});

const questionSchema = z
  .object({
    question: z.string().min(1).max(2000),
    options: z.array(z.string().max(1000)).length(4),
    correctAnswer: z.string(),
    explanation: z.string().max(3000),
  })
  .refine((q) => q.options.includes(q.correctAnswer));

export async function generateQuiz(input = {}) {
  const user = await getUserOrThrow();
  const { category, difficulty } = optionsSchema.parse(input);

  const quiz = await generateJSON(`
    Generate 10 ${difficulty.toLowerCase()}-level multiple choice ${CATEGORIES[category]}.
    They are for a ${industryLabel(user.industry)} professional${
      user.skills?.length ? ` with expertise in ${user.skills.join(", ")}` : ""
    }.

    Each question has exactly 4 different options of similar length.
    "correctAnswer" must be copied exactly from "options", in a varied position.

    Return JSON only:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `);

  // Drop any question whose answer isn't one of its options
  const questions = quiz.questions.filter((q) => questionSchema.safeParse(q).success);
  if (questions.length < 5) throw new Error("Not enough valid questions");
  return questions;
}

const resultSchema = z.object({
  category: z.enum(Object.keys(CATEGORIES)),
  questions: z.array(questionSchema).min(1).max(10),
  answers: z.array(z.string()).max(10),
});

export async function saveQuizResult(input) {
  const user = await getUserOrThrow();
  const { category, questions, answers } = resultSchema.parse(input);

  const results = questions.map((q, index) => ({
    question: q.question,
    answer: q.correctAnswer,
    userAnswer: answers[index] ?? "",
    isCorrect: q.correctAnswer === answers[index],
    explanation: q.explanation,
  }));
  const wrong = results.filter((result) => !result.isCorrect);

  let improvementTip = null;
  if (wrong.length > 0) {
    try {
      improvementTip = await generateText(`
        Someone preparing for ${industryLabel(user.industry)} interviews got these questions wrong:

        ${wrong
          .map((q) => `Question: "${q.question}"\nCorrect answer: "${q.answer}"\nTheir answer: "${q.userAnswer}"`)
          .join("\n\n")}

        In at most 2 encouraging sentences, say what to learn or practice next.
        Don't mention the mistakes themselves. Use plain text.
      `);
    } catch (error) {
      console.error("Error generating improvement tip:", error);
    }
  }

  const assessment = await db.assessment.create({
    data: {
      userId: user.id,
      quizScore: ((results.length - wrong.length) / results.length) * 100,
      questions: results,
      category,
      improvementTip,
    },
  });

  revalidatePath("/interview");
  revalidatePath("/dashboard");
  return assessment;
}
