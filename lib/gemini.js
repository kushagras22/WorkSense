import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const model = genAI.getGenerativeModel({
  model: "gemini-3.5-flash-lite",
});

export const parseJSON = (text) =>
  JSON.parse(text.replace(/```(?:json)?\n?/g, "").trim());

const isTemporary = (error) => [429, 500, 503].includes(error?.status);

// Gemini often returns a brief 503 under load, so try once more before failing.
export async function generateText(prompt, options = {}) {
  const request = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    ...options,
  };
  const run = async () =>
    (await model.generateContent(request, { timeout: 25000 })).response
      .text()
      .trim();

  try {
    return await run();
  } catch (error) {
    if (!isTemporary(error)) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return run();
  }
}

export async function generateJSON(prompt) {
  return parseJSON(
    await generateText(prompt, {
      generationConfig: { responseMimeType: "application/json" },
    })
  );
}
