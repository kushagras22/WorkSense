"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Eye, Loader2, Pencil } from "lucide-react";
import { saveResume } from "@/actions/resume";
import DownloadButton from "@/components/download-button";
import Field from "@/components/field";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { TEMPLATES } from "@/lib/resume";
import { cn } from "@/lib/utils";
import EntryList from "./entry-list";
import ImproveButton from "./improve-button";
import JobMatch from "./job-match";
import ResumePreview from "./resume-preview";

const CONTACT_FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "title", label: "Job title", placeholder: "Frontend developer" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  { name: "location", label: "Location", placeholder: "City, country" },
  { name: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/you" },
  { name: "website", label: "Website or portfolio", placeholder: "yoursite.com" },
];

// Saves a moment after typing stops. After a failure it waits for the next edit
// or a click on "Save now".
function useAutosave(resume) {
  const snapshot = JSON.stringify(resume);
  const [saved, setSaved] = useState(snapshot);
  const [failed, setFailed] = useState(null);
  const [saving, setSaving] = useState(false);
  const dirty = snapshot !== saved;

  const save = useCallback(async (value) => {
    setSaving(true);
    try {
      await saveResume(JSON.parse(value));
      setSaved(value);
      setFailed(null);
    } catch (error) {
      console.error(error);
      setFailed(value);
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    if (!dirty || saving || failed === snapshot) return;
    const timer = setTimeout(() => save(snapshot), 1000);
    return () => clearTimeout(timer);
  }, [dirty, saving, failed, snapshot, save]);

  // Leaving within that moment: save when changing pages, warn when closing
  const pending = useRef(null);
  useEffect(() => {
    pending.current = dirty ? snapshot : null;
  }, [dirty, snapshot]);
  useEffect(() => {
    const warn = (event) => {
      if (pending.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (pending.current) {
        saveResume(JSON.parse(pending.current)).catch(console.error);
      }
    };
  }, []);

  const status = failed === snapshot && !saving ? "failed" : dirty ? "saving" : "saved";
  return { status, saveNow: () => save(snapshot) };
}

function SaveStatus({ status, saveNow }) {
  if (status === "failed") {
    return (
      <Button variant="outline" onClick={saveNow} className="text-destructive">
        <AlertCircle /> Not saved. Save now
      </Button>
    );
  }
  return (
    <p role="status" className="flex h-10 items-center gap-2 px-2 text-sm text-muted-foreground">
      {status === "saving" ? (
        <>
          <Loader2 className="size-4 animate-spin" /> Saving…
        </>
      ) : (
        <>
          <Check className="size-4 text-success" /> Saved
        </>
      )}
    </p>
  );
}

const Section = ({ title, action, children }) => (
  <section>
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

export default function ResumeBuilder({ initialResume, initialTab }) {
  const [resume, setResume] = useState(initialResume);
  const [showPreview, setShowPreview] = useState(false);
  const [match, setMatch] = useState(null);
  const { status, saveNow } = useAutosave(resume);

  const set = (key) => (value) =>
    setResume((current) => ({
      ...current,
      [key]: typeof value === "function" ? value(current[key]) : value,
    }));

  return (
    <div className="page">
      <PageHeader title="Resume builder" description="Your changes save by themselves.">
        <SaveStatus status={status} saveNow={saveNow} />
        <DownloadButton onDownload={(pdf) => pdf.downloadResume(resume)} />
      </PageHeader>

      <Button
        variant="secondary"
        className="mb-4 w-full lg:hidden"
        onClick={() => setShowPreview((shown) => !shown)}
      >
        {showPreview ? <Pencil /> : <Eye />}
        {showPreview ? "Back to editing" : "Preview my resume"}
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className={cn("min-w-0 lg:block", showPreview && "hidden")}>
          <Tabs defaultValue={initialTab} className="gap-6">
            <TabsList className="h-11 w-full">
              <TabsTrigger value="edit">Content</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="match">Job match</TabsTrigger>
            </TabsList>

            <TabsContent value="edit" className="fade-in space-y-10">
              <Section title="Contact">
                <div className="grid gap-4 sm:grid-cols-2">
                  {CONTACT_FIELDS.map(({ name, label, ...props }) => (
                    <Field key={name} id={name} label={label}>
                      <Input
                        id={name}
                        maxLength={300}
                        value={resume.contact[name]}
                        onChange={(e) => {
                          const { value } = e.target;
                          set("contact")((contact) => ({ ...contact, [name]: value }));
                        }}
                        {...props}
                      />
                    </Field>
                  ))}
                </div>
              </Section>

              <Section
                title="Summary"
                action={<ImproveButton type="summary" value={resume.summary} onChange={set("summary")} />}
              >
                <Textarea
                  aria-label="Summary"
                  className="min-h-28"
                  maxLength={5000}
                  placeholder="Two or three sentences on who you are and what you're good at."
                  value={resume.summary}
                  onChange={(e) => set("summary")(e.target.value)}
                />
              </Section>

              <Section title="Skills">
                <Textarea
                  aria-label="Skills"
                  maxLength={5000}
                  placeholder="Separate skills with commas"
                  value={resume.skills}
                  onChange={(e) => set("skills")(e.target.value)}
                />
              </Section>

              <Section title="Work experience">
                <EntryList type="experience" entries={resume.experience} onChange={set("experience")} />
              </Section>
              <Section title="Projects">
                <EntryList type="projects" entries={resume.projects} onChange={set("projects")} />
              </Section>
              <Section title="Education">
                <EntryList type="education" entries={resume.education} onChange={set("education")} />
              </Section>

              <Section title="Anything else">
                <Textarea
                  aria-label="Additional information"
                  maxLength={20000}
                  placeholder="Certificates, languages, volunteering"
                  value={resume.extra}
                  onChange={(e) => set("extra")(e.target.value)}
                />
              </Section>
            </TabsContent>

            <TabsContent value="design" className="fade-in">
              <div className="grid gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Template">
                {Object.entries(TEMPLATES).map(([key, template]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={resume.template === key}
                    onClick={() => set("template")(key)}
                    className={cn(
                      "shine rounded-xl border-2 p-3 text-left transition-all duration-200 hover:scale-[0.98] active:scale-95",
                      resume.template === key ? "border-primary" : "border-border hover:border-input"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="block aspect-[4/5] overflow-hidden rounded bg-white p-3"
                      style={{ fontFamily: `"${template.family}"`, textAlign: template.align, color: template.accent }}
                    >
                      <span className="block font-semibold" style={{ fontSize: template.name * 0.7 }}>
                        Aa Bb
                      </span>
                      {Array.from({ length: template.gap < 10 ? 10 : 7 }, (_, i) => (
                        <span
                          key={i}
                          className="block rounded-sm"
                          style={{
                            height: i % 4 === 0 ? 4 : 3,
                            width: i % 4 === 0 ? "45%" : `${95 - (i % 3) * 12}%`,
                            marginTop: i % 4 === 0 ? 9 : 5,
                            marginInline: template.align === "center" && i === 0 ? "auto" : undefined,
                            background: i % 4 === 0 ? template.accent : "#cfd8d6",
                          }}
                        />
                      ))}
                    </span>
                    <span className="mt-3 flex items-center justify-between font-semibold">
                      {template.label}
                      {resume.template === key && <Check className="size-5 text-primary" />}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-muted-foreground">
                All three use one column and standard headings, so applicant
                tracking systems can read them.
              </p>
            </TabsContent>

            <TabsContent value="match" className="fade-in">
              <JobMatch resume={resume} result={match} onResult={setMatch} />
            </TabsContent>
          </Tabs>
        </div>

        <div className={cn("min-w-0 lg:block", !showPreview && "hidden")}>
          <div className="lg:sticky lg:top-10 lg:max-h-[calc(100dvh-5rem)] lg:overflow-y-auto">
            <ResumePreview resume={resume} />
          </div>
        </div>
      </div>
    </div>
  );
}
