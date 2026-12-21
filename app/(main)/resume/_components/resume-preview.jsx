import {
  TEMPLATES,
  contactItems,
  dateRange,
  resumeSections,
  toLines,
} from "@/lib/resume";

// Sizes are PDF points scaled to the preview's width, so this is a small
// version of the A4 page that gets downloaded.
const pt = (value) => `calc(${value} * 100cqw / 595)`;

function Lines({ lines }) {
  return lines.map((line, index) => (
    <p key={index} className="flex" style={{ marginTop: index ? pt(2) : 0 }}>
      {line.bullet && (
        <span className="shrink-0" style={{ width: pt(11) }}>
          •
        </span>
      )}
      <span className="min-w-0">{line.text}</span>
    </p>
  ));
}

export default function ResumePreview({ resume }) {
  const t = TEMPLATES[resume.template];
  const sections = resumeSections(resume);
  const contacts = contactItems(resume.contact);

  return (
    <div className="@container overflow-hidden rounded-lg border bg-white shadow-lg">
      <div
        className="[overflow-wrap:anywhere] transition-[padding] duration-300"
        style={{
          minHeight: pt(842),
          padding: pt(t.pad),
          fontFamily: `"${t.family}", sans-serif`,
          fontSize: pt(t.base),
          lineHeight: t.line,
          color: "#1f2625",
        }}
      >
        <div style={{ textAlign: t.align }}>
          <p style={{ fontSize: pt(t.name), fontWeight: 600, lineHeight: 1.2, color: "#101615" }}>
            {resume.contact.name || "Your name"}
          </p>
          <p style={{ fontSize: pt(t.heading), fontWeight: 600, color: t.accent }}>
            {resume.contact.title}
          </p>
          <p style={{ marginTop: pt(3), color: "#46514f" }}>
            {contacts.map((item) => item.text).join("  |  ")}
          </p>
        </div>
        {sections.map((section) => (
          <div key={section.heading} style={{ marginTop: pt(t.gap) }}>
            <p
              style={{
                fontSize: pt(t.heading),
                fontWeight: 600,
                color: t.accent,
                borderBottom: `1px solid ${t.accent}`,
                paddingBottom: pt(1.5),
                marginBottom: pt(5),
              }}
            >
              {section.heading}
            </p>
            {section.lines && <Lines lines={section.lines} />}
            {section.items?.map((item, index) => (
              <div key={item.id} style={{ marginTop: index ? pt(t.gap * 0.65) : 0 }}>
                <div className="flex justify-between" style={{ gap: pt(12) }}>
                  <p>
                    <span style={{ fontWeight: 600 }}>{item.title}</span>
                    {item.title && item.organization ? ", " : ""}
                    {item.organization}
                  </p>
                  <p className="shrink-0" style={{ color: "#46514f" }}>
                    {dateRange(item)}
                  </p>
                </div>
                <div style={{ marginTop: pt(2) }}>
                  <Lines lines={toLines(item.description)} />
                </div>
              </div>
            ))}
          </div>
        ))}
        {!sections.length && (
          <p style={{ marginTop: pt(30), color: "#5d6a68" }}>
            Your resume appears here as you type.
          </p>
        )}
      </div>
    </div>
  );
}
