import { z } from "zod";

const text = (max = 300) => z.string().max(max).default("");

const entrySchema = z.object({
  id: z.string().max(60),
  title: text(),
  organization: text(),
  startDate: text(40),
  endDate: text(40),
  current: z.boolean().default(false),
  description: text(5000),
});
const entries = z.array(entrySchema).max(30).default([]);

export const resumeSchema = z.object({
  version: z.literal(2),
  template: z.enum(["modern", "classic", "compact"]).default("modern"),
  contact: z.object({
    name: text(),
    title: text(),
    email: text(),
    phone: text(),
    location: text(),
    linkedin: text(),
    website: text(),
  }),
  summary: text(5000),
  skills: text(5000),
  experience: entries,
  education: entries,
  projects: entries,
  extra: text(20000),
});

export const ENTRY_SECTIONS = [
  { key: "experience", heading: "Work experience" },
  { key: "projects", heading: "Projects" },
  { key: "education", heading: "Education" },
];

// Shared by the on-screen preview and the PDF, so both look the same.
// Sizes are PDF points on an A4 page (595pt wide).
export const TEMPLATES = {
  modern: {
    label: "Modern",
    family: "Plex Sans",
    accent: "#0b5351",
    align: "left",
    base: 10,
    name: 24,
    heading: 11.5,
    pad: 42,
    gap: 13,
    line: 1.45,
  },
  classic: {
    label: "Classic",
    family: "Plex Serif",
    accent: "#1a1a1a",
    align: "center",
    base: 10,
    name: 23,
    heading: 11.5,
    pad: 46,
    gap: 13,
    line: 1.45,
  },
  compact: {
    label: "Compact",
    family: "Plex Sans",
    accent: "#1f3a5f",
    align: "left",
    base: 8.8,
    name: 19,
    heading: 10,
    pad: 32,
    gap: 9,
    line: 1.35,
  },
};

const newId = () => Math.random().toString(36).slice(2, 10);

export const newEntry = () => ({
  id: newId(),
  title: "",
  organization: "",
  startDate: "",
  endDate: "",
  current: false,
  description: "",
});

const emptyContact = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  website: "",
};

export const emptyResume = (contact = {}, rest = {}) => ({
  version: 2,
  template: "modern",
  contact: { ...emptyContact, ...contact },
  summary: "",
  skills: "",
  experience: [],
  education: [],
  projects: [],
  extra: "",
  ...rest,
});

// Resumes saved before version 2 are markdown. Anything that isn't recognised
// goes into "extra", so no text is ever lost.
function parseMarkdownResume(markdown, defaults) {
  const resume = emptyResume(defaults);
  const leftovers = [];
  const sections = markdown.replace(/\r\n/g, "\n").split(/^## /m);

  if (sections[0].trim()) leftovers.push(sections[0].trim());

  for (const section of sections.slice(1)) {
    const [headingLine, ...lines] = section.split("\n");
    const heading = headingLine.trim();
    const body = lines.join("\n").trim();
    const key = heading.toLowerCase();

    if (headingLine.includes("<div")) {
      const name = heading.replace(/<[^>]+>/g, "").trim();
      if (name && name !== "undefined" && name !== "null") {
        resume.contact.name = name;
      }
      const parts = body.replace(/<[^>]+>/g, "").split(/\s\|\s|\n/);
      for (const raw of parts) {
        const part = raw.trim();
        if (!part) continue;
        if (part.startsWith("📧")) resume.contact.email = part.slice(2).trim();
        else if (part.startsWith("📱"))
          resume.contact.phone = part.slice(2).trim();
        else if (part.startsWith("💼"))
          resume.contact.linkedin = part.slice(2).trim();
        else if (part.startsWith("🐦"))
          resume.contact.website = part.match(/\((.+)\)/)?.[1] ?? "";
        else leftovers.push(part);
      }
      continue;
    }
    if (key === "professional summary" && !resume.summary) {
      resume.summary = body;
      continue;
    }
    if (key === "skills" && !resume.skills) {
      resume.skills = body;
      continue;
    }

    const target = { "work experience": "experience", education: "education", projects: "projects" }[key];
    const blocks = body.split(/^### /m);
    if (target && !blocks[0].trim() && blocks.length > 1) {
      for (const block of blocks.slice(1)) {
        const [titleLine, ...rest] = block.split("\n");
        const [title, ...organization] = titleLine.split(" @ ");
        const content = rest.join("\n").trim().split("\n");
        const dates = content[0].match(/^(\S.*?) - (.+)$/);
        const current = dates?.[2].trim() === "Present";
        resume[target].push({
          ...newEntry(),
          title: title.trim(),
          organization: organization.join(" @ ").trim(),
          startDate: dates?.[1].trim() ?? "",
          endDate: dates && !current ? dates[2].trim() : "",
          current,
          description: (dates ? content.slice(1) : content).join("\n").trim(),
        });
      }
      continue;
    }
    leftovers.push(`${heading}\n${body}`.trim());
  }

  resume.extra = leftovers.join("\n\n");
  return resume;
}

export function parseResume(content, defaults = {}) {
  if (!content?.trim()) return null;
  let json;
  try {
    json = JSON.parse(content);
  } catch {
    return parseMarkdownResume(content, defaults);
  }
  const result = resumeSchema.safeParse(json);
  return result.success ? result.data : parseMarkdownResume(content, defaults);
}

// One line is a paragraph. Several lines, or a leading dash, are bullet points.
export function toLines(value) {
  const lines = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const marker = /^[-•*–]\s+/;
  return lines.map((line) => ({
    text: line.replace(marker, "").replace(/\*\*(.+?)\*\*/g, "$1"),
    bullet: lines.length > 1 || marker.test(line),
  }));
}

export const dateRange = ({ startDate, endDate, current }) =>
  [startDate, current ? "Present" : endDate].filter(Boolean).join(" – ");

const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
// Only http(s) links are allowed out, so "javascript:" can never become a link.
const fullUrl = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export function contactItems({ email, phone, location, linkedin, website }) {
  return [
    email && { text: email, href: `mailto:${email}` },
    phone && { text: phone },
    location && { text: location },
    linkedin && { text: shortUrl(linkedin), href: fullUrl(linkedin) },
    website && { text: shortUrl(website), href: fullUrl(website) },
  ].filter(Boolean);
}

const filledEntry = (entry) =>
  Boolean(entry.title || entry.organization || entry.description);

// The resume as simple sections, ready to draw
export function resumeSections(resume) {
  return [
    resume.summary.trim() && {
      heading: "Summary",
      lines: toLines(resume.summary),
    },
    resume.skills.trim() && {
      heading: "Skills",
      lines: [
        {
          text: resume.skills
            .split(/[,\n]/)
            .map((skill) => skill.trim())
            .filter(Boolean)
            .join(", "),
        },
      ],
    },
    ...ENTRY_SECTIONS.map(({ key, heading }) => {
      const items = resume[key].filter(filledEntry);
      return items.length > 0 && { heading, items };
    }),
    resume.extra.trim() && {
      heading: "Additional information",
      lines: toLines(resume.extra),
    },
  ].filter(Boolean);
}

export function resumeToText(resume) {
  const body = resumeSections(resume).map((section) => {
    const lines = section.items
      ? section.items.map(
          (item) =>
            `${[item.title, item.organization].filter(Boolean).join(", ")} ${dateRange(item)}\n${item.description}`
        )
      : section.lines.map((line) => line.text);
    return `${section.heading.toUpperCase()}\n${lines.join("\n")}`;
  });
  return [resume.contact.name, resume.contact.title, ...body]
    .filter(Boolean)
    .join("\n\n");
}

export function resumeChecklist(resume) {
  return [
    { label: "Name and email", done: Boolean(resume?.contact.name && resume.contact.email) },
    { label: "Summary", done: (resume?.summary.trim().length ?? 0) >= 40 },
    { label: "Skills", done: Boolean(resume?.skills.trim()) },
    { label: "Work or project", done: Boolean(resume && [...resume.experience, ...resume.projects].some(filledEntry)) },
    { label: "Education", done: Boolean(resume?.education.some(filledEntry)) },
  ];
}
