import { model, parseJSON } from "../gemini";
import { insightsPrompt, nextWeek, toInsightData } from "../insights";
import { db } from "../prisma";
import { inngest } from "./client";

export const generateIndustryInsights = inngest.createFunction(
  { name: "Generate Industry Insights" },
  { cron: "0 0 * * 0" },
  async ({ step }) => {
    const industries = await step.run("Fetch Industries", async () => {
      return await db.industryInsight.findMany({
        select: { industry: true },
      });
    });

    for (const { industry } of industries) {
      const res = await step.ai.wrap(
        "gemini",
        async (p) => {
          return await model.generateContent(p);
        },
        insightsPrompt(industry)
      );

      const text = res.response.candidates[0].content.parts[0].text || "";
      const insights = toInsightData(parseJSON(text));

      await step.run(`Update ${industry} insights`, async () => {
        await db.industryInsight.update({
          where: { industry },
          data: {
            ...insights,
            lastUpdated: new Date(),
            nextUpdate: nextWeek(),
          },
        });
      });
    }
  }
);
