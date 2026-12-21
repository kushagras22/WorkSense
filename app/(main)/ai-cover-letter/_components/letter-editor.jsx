"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { updateCoverLetter } from "@/actions/cover-letter";
import DownloadButton from "@/components/download-button";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import useFetch from "@/hooks/use-fetch";
import { parseMarkdown } from "@/lib/markdown";

function LetterPreview({ content }) {
  return (
    <div className="rounded-lg border bg-white p-6 text-[#1f2625] shadow-lg sm:p-12" style={{ fontFamily: '"Plex Sans", sans-serif' }}>
      {parseMarkdown(content).map((block, index) => (
        <p
          key={index}
          className={
            block.type === "bullet"
              ? "mb-1 ml-5 list-item list-disc"
              : block.type === "heading"
                ? "mb-4 text-lg font-semibold"
                : "mb-4 whitespace-pre-line"
          }
        >
          {block.lines.map((runs, line) => (
            <span key={line}>
              {line > 0 && "\n"}
              {runs.map((run, i) => (
                <span key={i} className={run.bold ? "font-semibold" : run.italic ? "italic" : undefined}>
                  {run.text}
                </span>
              ))}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

const toPlainText = (content) =>
  parseMarkdown(content)
    .map((block) =>
      (block.type === "bullet" ? "- " : "") +
      block.lines.map((runs) => runs.map((run) => run.text).join("")).join("\n")
    )
    .join("\n\n");

export default function LetterEditor({ id, title, initialContent }) {
  const [content, setContent] = useState(initialContent);
  const [saved, setSaved] = useState(initialContent);
  const { loading, run } = useFetch(updateCoverLetter, "Your changes weren't saved. Please try again.");
  const dirty = content !== saved;
  const placeholders = content.match(/\[[^\]\n]+\]/g)?.length ?? 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async () => {
    const value = content;
    if (await run(id, value)) {
      setSaved(value);
      toast.success("Letter saved");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(content));
      toast.success("Letter copied");
    } catch {
      toast.error("Copying was blocked by your browser.");
    }
  };

  return (
    <>
      <PageHeader
        title={title}
        description={
          placeholders
            ? `${placeholders} [${placeholders === 1 ? "placeholder" : "placeholders"}] to fill in before you send it.`
            : "Read it through once more before you send it."
        }
      >
        <Button variant="outline" onClick={copy}>
          <Copy /> Copy
        </Button>
        <Button variant="outline" onClick={save} disabled={!dirty || loading}>
          {loading ? <Loader2 className="animate-spin" /> : dirty ? <Save /> : <Check />}
          {loading ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Button>
        <DownloadButton onDownload={(pdf) => pdf.downloadLetter(`${title} cover letter`, content)} />
      </PageHeader>

      <Tabs defaultValue="preview" className="mx-auto max-w-3xl gap-4">
        <TabsList className="h-11 w-full sm:w-64">
          <TabsTrigger value="preview">Letter</TabsTrigger>
          <TabsTrigger value="edit">Edit</TabsTrigger>
        </TabsList>
        <TabsContent value="preview" className="fade-in">
          <LetterPreview content={content} />
        </TabsContent>
        <TabsContent value="edit" className="fade-in">
          <Textarea
            aria-label="Letter text"
            className="min-h-[32rem] p-5 leading-relaxed"
            maxLength={20000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </TabsContent>
      </Tabs>
    </>
  );
}
