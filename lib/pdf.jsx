// Creates real PDF files with selectable text, in the browser. Loaded only when
// someone clicks a download button, so it never slows a page down.
import {
  Document,
  Font,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from "@react-pdf/renderer";
import { parseMarkdown } from "./markdown";
import { TEMPLATES, contactItems, dateRange, resumeSections, toLines } from "./resume";

for (const name of ["Sans", "Serif"]) {
  Font.register({
    family: `Plex ${name}`,
    fonts: [400, 600].map((fontWeight) => ({
      src: `/fonts/Plex${name}-${fontWeight}.ttf`,
      fontWeight,
    })),
  });
}
// Never split words across lines
Font.registerHyphenationCallback((word) => [word]);

function Lines({ lines, gap = 2 }) {
  return lines.map((line, index) => (
    <View key={index} style={{ flexDirection: "row", marginTop: index ? gap : 0 }}>
      {line.bullet && <Text style={{ width: 11 }}>•</Text>}
      <Text style={{ flex: 1 }}>{line.text}</Text>
    </View>
  ));
}

export function ResumeDocument({ resume }) {
  const t = TEMPLATES[resume.template];
  const centered = t.align === "center";
  const s = StyleSheet.create({
    page: {
      padding: t.pad,
      fontFamily: t.family,
      fontSize: t.base,
      lineHeight: t.line,
      color: "#1f2625",
    },
    name: { fontSize: t.name, fontWeight: 600, lineHeight: 1.2, color: "#101615" },
    title: { fontSize: t.heading, fontWeight: 600, color: t.accent },
    contact: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: centered ? "center" : "flex-start",
      marginTop: 3,
      color: "#46514f",
    },
    link: { color: "#46514f", textDecoration: "none" },
    heading: {
      fontSize: t.heading,
      fontWeight: 600,
      color: t.accent,
      borderBottom: `0.75pt solid ${t.accent}`,
      paddingBottom: 1.5,
      marginBottom: 5,
    },
  });
  const contacts = contactItems(resume.contact);

  return (
    <Document title={`${resume.contact.name || "My"} resume`} author={resume.contact.name}>
      <Page size="A4" style={s.page}>
        <View style={{ textAlign: t.align }}>
          {resume.contact.name && <Text style={s.name}>{resume.contact.name}</Text>}
          {resume.contact.title && <Text style={s.title}>{resume.contact.title}</Text>}
          <View style={s.contact}>
            {contacts.map((item, index) => (
              <View key={item.text} style={{ flexDirection: "row" }}>
                {index > 0 && <Text style={{ marginHorizontal: 5 }}>|</Text>}
                {item.href ? (
                  <Link src={item.href} style={s.link}>
                    {item.text}
                  </Link>
                ) : (
                  <Text>{item.text}</Text>
                )}
              </View>
            ))}
          </View>
        </View>
        {resumeSections(resume).map((section) => (
          <View key={section.heading} style={{ marginTop: t.gap }}>
            <Text style={s.heading} minPresenceAhead={40}>
              {section.heading}
            </Text>
            {section.lines && <Lines lines={section.lines} />}
            {section.items?.map((item, index) => (
              <View key={item.id} style={{ marginTop: index ? t.gap * 0.65 : 0 }}>
                <View
                  style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}
                  wrap={false}
                  minPresenceAhead={24}
                >
                  <Text style={{ flex: 1 }}>
                    <Text style={{ fontWeight: 600 }}>{item.title}</Text>
                    {item.title && item.organization ? ", " : ""}
                    {item.organization}
                  </Text>
                  <Text style={{ color: "#46514f" }}>{dateRange(item)}</Text>
                </View>
                <View style={{ marginTop: 2 }}>
                  <Lines lines={toLines(item.description)} />
                </View>
              </View>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}

const Runs = ({ runs }) =>
  runs.map((run, index) => (
    <Text key={index} style={run.bold ? { fontWeight: 600 } : undefined}>
      {run.text}
    </Text>
  ));

export function LetterDocument({ title, content }) {
  return (
    <Document title={title}>
      <Page
        size="A4"
        style={{
          padding: 64,
          fontFamily: "Plex Sans",
          fontSize: 10.5,
          lineHeight: 1.55,
          color: "#1f2625",
        }}
      >
        {parseMarkdown(content).map((block, index) => (
          <View
            key={index}
            style={{ marginBottom: block.type === "bullet" ? 3 : 10, flexDirection: "row" }}
          >
            {block.type === "bullet" && <Text style={{ width: 12 }}>•</Text>}
            <Text
              style={{
                flex: 1,
                ...(block.type === "heading" && { fontWeight: 600, fontSize: 13 }),
              }}
            >
              {block.lines.map((runs, line) => (
                <Text key={line}>
                  {line > 0 && "\n"}
                  <Runs runs={runs} />
                </Text>
              ))}
            </Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}

const fileName = (name) =>
  `${name.trim().replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "") || "document"}.pdf`;

async function download(document_, name) {
  const blob = await pdf(document_).toBlob();
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: fileName(name),
  });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const downloadResume = (resume) =>
  download(
    <ResumeDocument resume={resume} />,
    resume.contact.name ? `${resume.contact.name} resume` : "resume"
  );

export const downloadLetter = (title, content) =>
  download(<LetterDocument title={title} content={content} />, title);
