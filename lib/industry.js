import { industries } from "@/app/data/industries";

const slug = (name) => name.toLowerCase().replace(/ /g, "-");

export const toIndustryKey = (industryId, subIndustry) =>
  `${industryId}-${slug(subIndustry)}`;

// "tech-software-development" -> { industry: {...}, subIndustry: "Software Development" }
export function parseIndustryKey(key) {
  for (const industry of industries) {
    const subIndustry = industry.subIndustries.find(
      (name) => toIndustryKey(industry.id, name) === key
    );
    if (subIndustry) return { industry, subIndustry };
  }
  return null;
}

export const industryLabel = (key) =>
  parseIndustryKey(key)?.subIndustry ?? key?.replace(/-/g, " ") ?? "";
