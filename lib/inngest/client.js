import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "work-sense",
  name: "WorkSense",
  credentials: {
    gemini: {
      apiKey: process.env.GEMINI_API_KEY,
    },  
  },
});
