"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { dateRange, newEntry } from "@/lib/resume";
import ImproveButton from "./improve-button";

const LABELS = {
  experience: {
    add: "Add a job",
    untitled: "New job",
    title: "Job title",
    organization: "Company",
    current: "I work here now",
    description: "What you did",
    hint: "One achievement per line becomes a bullet point.",
  },
  education: {
    add: "Add education",
    untitled: "New education",
    title: "Degree or course",
    organization: "School or university",
    current: "I study here now",
    description: "Details (optional)",
    hint: "Grades, awards or relevant courses.",
  },
  projects: {
    add: "Add a project",
    untitled: "New project",
    title: "Project name",
    organization: "Your role or link",
    current: "I'm still working on it",
    description: "What you made",
    hint: "One point per line becomes a bullet point.",
  },
};

export default function EntryList({ type, entries, onChange }) {
  const [openId, setOpenId] = useState(null);
  const labels = LABELS[type];

  // Updates work on the latest list, as the AI may answer after other edits
  const update = (id, changes) =>
    onChange((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const move = (index, step) =>
    onChange((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      next.splice(index + step, 0, item);
      return next;
    });

  const add = () => {
    const entry = newEntry();
    onChange((list) => [...list, entry]);
    setOpenId(entry.id);
  };

  const remove = (entry, index) => {
    onChange((list) => list.filter((item) => item.id !== entry.id));
    toast("Removed", {
      action: {
        label: "Undo",
        onClick: () =>
          onChange((list) => [...list.slice(0, index), entry, ...list.slice(index)]),
      },
    });
  };

  return (
    <div className="space-y-3">
      {entries.map((entry, index) => {
        const open = openId === entry.id;
        const id = `${type}-${entry.id}`;
        return (
          <div key={entry.id} className="fade-in rounded-lg border bg-card">
            <div className="flex items-center gap-1 p-2">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : entry.id)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-accent"
              >
                <ChevronDown
                  className={`size-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {[entry.title, entry.organization].filter(Boolean).join(", ") ||
                      labels.untitled}
                  </span>
                  <span className="block text-sm text-muted-foreground">{dateRange(entry)}</span>
                </span>
              </button>
              <Button type="button" variant="ghost" size="icon" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUp />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Move down" disabled={index === entries.length - 1} onClick={() => move(index, 1)}>
                <ArrowDown />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Remove" onClick={() => remove(entry, index)}>
                <Trash2 />
              </Button>
            </div>
            {open && (
              <div className="page grid gap-4 border-t p-4 sm:grid-cols-2">
                <Field id={`${id}-title`} label={labels.title}>
                  <Input id={`${id}-title`} maxLength={300} value={entry.title} onChange={(e) => update(entry.id, { title: e.target.value })} />
                </Field>
                <Field id={`${id}-org`} label={labels.organization}>
                  <Input id={`${id}-org`} maxLength={300} value={entry.organization} onChange={(e) => update(entry.id, { organization: e.target.value })} />
                </Field>
                <Field id={`${id}-start`} label="Start">
                  <Input id={`${id}-start`} maxLength={40} placeholder="Jan 2023" value={entry.startDate} onChange={(e) => update(entry.id, { startDate: e.target.value })} />
                </Field>
                <Field id={`${id}-end`} label="End">
                  <Input id={`${id}-end`} maxLength={40} placeholder={entry.current ? "Present" : "Mar 2025"} disabled={entry.current} value={entry.current ? "" : entry.endDate} onChange={(e) => update(entry.id, { endDate: e.target.value })} />
                </Field>
                <label className="flex items-center gap-2.5 sm:col-span-2">
                  <input type="checkbox" className="size-5 accent-primary" checked={entry.current} onChange={(e) => update(entry.id, { current: e.target.checked })} />
                  {labels.current}
                </label>
                <Field id={`${id}-text`} label={labels.description} hint={labels.hint} className="sm:col-span-2">
                  <Textarea id={`${id}-text`} maxLength={5000} className="min-h-32" value={entry.description} onChange={(e) => update(entry.id, { description: e.target.value })} />
                </Field>
                <div className="sm:col-span-2">
                  <ImproveButton type={type} value={entry.description} onChange={(description) => update(entry.id, { description })} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      <Button type="button" variant="outline" className="w-full border-dashed" disabled={entries.length >= 30} onClick={add}>
        <Plus /> {labels.add}
      </Button>
    </div>
  );
}
