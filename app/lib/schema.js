import { z } from "zod";

export const onboardingSchema = z.object({
  industry: z
    .string({ required_error: "Please select an industry" })
    .min(1, "Please select an industry"),
  subIndustry: z
    .string({ required_error: "Please select a specialization" })
    .min(1, "Please select a specialization"),
  bio: z.string().max(500, "Keep your bio under 500 characters").optional(),
  experience: z
    .string()
    .min(1, "Enter your years of experience")
    .transform((val) => parseInt(val, 10))
    .pipe(
      z
        .number({ invalid_type_error: "Enter a number" })
        .min(0, "Experience must be at least 0 years")
        .max(50, "Experience cannot exceed 50 years")
    ),
  skills: z.string().transform((val) =>
    val
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean)
  ),
});

// What the server accepts, whatever the browser sends
export const profileSchema = z.object({
  industry: z.string().max(200),
  experience: z.number().int().min(0).max(50),
  bio: z.string().max(500).optional(),
  skills: z.array(z.string().max(100)).max(60),
});

export const coverLetterSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(200),
  jobTitle: z.string().trim().min(1, "Job title is required").max(200),
  jobDescription: z
    .string()
    .trim()
    .min(1, "Job description is required")
    .max(15000, "Keep the job description under 15,000 characters"),
  tone: z.enum(["Professional", "Warm", "Direct"]).default("Professional"),
});
