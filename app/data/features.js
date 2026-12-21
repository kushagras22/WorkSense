import { FileText, LineChart, Mail, MessagesSquare } from "lucide-react";

export const features = [
  {
    icon: FileText,
    title: "Resume builder",
    description:
      "Fill in a simple form and watch your resume take shape. Pick a template, sharpen the wording with AI and download a PDF.",
    href: "/resume",
    wide: true,
  },
  {
    icon: LineChart,
    title: "Industry insights",
    description:
      "See estimated pay by role, demand, trends and how your skills compare in your field.",
    href: "/insights",
  },
  {
    icon: MessagesSquare,
    title: "Interview practice",
    description:
      "Take quizzes on technical, behavioral or industry topics, with every answer explained.",
    href: "/interview",
  },
  {
    icon: Mail,
    title: "Cover letters",
    description:
      "Paste a job description, choose a tone and get a letter based on your own background. Edit it, save it and download it.",
    href: "/ai-cover-letter",
    wide: true,
  },
];
