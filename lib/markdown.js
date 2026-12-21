// A small parser for the markdown used in cover letters: headings, lists,
// paragraphs, bold and italic. Returns plain data, so nothing is ever injected
// as HTML.
export const parseInline = (text) =>
  text
    .split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith("**") && part.length > 4)
        return { text: part.slice(2, -2), bold: true };
      if (part.startsWith("*") && part.length > 2)
        return { text: part.slice(1, -1), italic: true };
      return { text: part };
    });

export function parseMarkdown(markdown = "") {
  const blocks = [];
  for (const chunk of markdown.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let paragraph = null;
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      if (/^([-*_])\1{2,}$/.test(line)) {
        paragraph = null;
        continue;
      }
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      const bullet = line.match(/^[-*•]\s+(.*)$/);
      if (heading || bullet) {
        blocks.push({
          type: heading ? "heading" : "bullet",
          lines: [parseInline((heading ?? bullet)[1])],
        });
        paragraph = null;
      } else {
        if (!paragraph) {
          paragraph = { type: "paragraph", lines: [] };
          blocks.push(paragraph);
        }
        paragraph.lines.push(parseInline(line));
      }
    }
  }
  return blocks;
}
