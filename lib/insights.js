import { db } from "./prisma";
import { generateJSON } from "./gemini";

const WEEK = 7 * 24 * 60 * 60 * 1000;
export const nextWeek = () => new Date(Date.now() + WEEK);

export const insightsPrompt = (industry) => `
  Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
  {
    "salaryRanges": [
      { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
    ],
    "growthRate": number,
    "demandLevel": "HIGH" | "MEDIUM" | "LOW",
    "topSkills": ["skill1", "skill2"],
    "marketOutlook": "POSITIVE" | "NEUTRAL" | "NEGATIVE",
    "keyTrends": ["trend1", "trend2"],
    "recommendedSkills": ["skill1", "skill2"]
  }

  IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
  Include at least 5 common roles for salary ranges.
  Salaries are typical yearly pay (CTC) for jobs in India, in Indian rupees, as full numbers without commas (for example 1200000 for 12 lakh).
  "location" is an Indian city or "India".
  Growth rate should be a percentage.
  Include at least 5 skills and trends.
`;

const CURRENCY = "INR";

// Insights saved before the switch to rupees are in dollars and have no currency
export const isInRupees = (insights) =>
  insights.salaryRanges.every((range) => range.currency === CURRENCY);

// Keep only known columns, so an unexpected key can't break the database write.
export const toInsightData = (raw) => ({
  salaryRanges: raw.salaryRanges.map((range) => ({ ...range, currency: CURRENCY })),
  growthRate: Number(raw.growthRate),
  demandLevel: raw.demandLevel,
  topSkills: raw.topSkills,
  marketOutlook: raw.marketOutlook,
  keyTrends: raw.keyTrends,
  recommendedSkills: raw.recommendedSkills,
});

const generate = async (industry) =>
  toInsightData(await generateJSON(insightsPrompt(industry)));

export async function ensureInsights(industry) {
  const existing = await db.industryInsight.findUnique({ where: { industry } });
  if (existing && isInRupees(existing)) return existing;

  let insights;
  try {
    insights = await generate(industry);
  } catch (error) {
    // Old insights are still useful; the page leaves out pay that isn't in rupees
    if (!existing) throw error;
    console.error(`Could not convert insights for ${industry}:`, error);
    return existing;
  }

  // Upsert in case another user added the same industry in the meantime
  const data = { ...insights, lastUpdated: new Date(), nextUpdate: nextWeek() };
  return db.industryInsight.upsert({
    where: { industry },
    update: data,
    create: { industry, ...data },
  });
}

// Runs after the page has been sent, so nobody waits for the refresh.
export async function refreshInsights(industry) {
  // Claim the refresh so parallel visits don't all call the AI. If it fails,
  // it can be tried again after ten minutes.
  const { count } = await db.industryInsight.updateMany({
    where: { industry, nextUpdate: { lt: new Date() } },
    data: { nextUpdate: new Date(Date.now() + 10 * 60 * 1000) },
  });
  if (!count) return;

  try {
    const insights = await generate(industry);
    await db.industryInsight.update({
      where: { industry },
      data: { ...insights, lastUpdated: new Date(), nextUpdate: nextWeek() },
    });
  } catch (error) {
    console.error(`Could not refresh insights for ${industry}:`, error);
  }
}
