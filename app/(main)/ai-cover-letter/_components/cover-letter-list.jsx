"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCoverLetter } from "@/actions/cover-letter";
import LocalDate from "@/components/local-date";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";

export default function CoverLetterList({ letters }) {
  const [deletingId, setDeletingId] = useState(null);
  const { run } = useFetch(deleteCoverLetter, "The letter wasn't deleted. Please try again.");

  const remove = async (id) => {
    setDeletingId(id);
    if (await run(id)) toast.success("Letter deleted");
    setDeletingId(null);
  };

  if (!letters.length) {
    return (
      <div className="rounded-xl bg-secondary p-8 sm:p-12">
        <h2 className="text-2xl font-bold">Found a job you like?</h2>
        <p className="mt-2 max-w-[50ch] text-muted-foreground">
          Paste its description and get a first draft based on your own background.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/ai-cover-letter/new">Write my first letter</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="stagger lift-group space-y-3">
      {letters.map((letter) => (
        <li
          key={letter.id}
          className="lift lift-row relative flex items-start gap-4 rounded-xl border bg-card p-5 sm:p-6"
        >
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold">
              {/* The link covers the whole card */}
              <Link href={`/ai-cover-letter/${letter.id}`} className="after:absolute after:inset-0 after:rounded-xl">
                {letter.jobTitle} at {letter.companyName}
              </Link>
            </h2>
            <p className="text-sm text-muted-foreground">
              <LocalDate date={letter.createdAt} />
            </p>
            <p className="mt-2 line-clamp-2 text-muted-foreground">{letter.jobDescription}</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative z-10"
                disabled={deletingId === letter.id}
                aria-label={`Delete letter for ${letter.jobTitle} at ${letter.companyName}`}
              >
                {deletingId === letter.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this letter?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your letter for {letter.jobTitle} at {letter.companyName} will be gone for good.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-background hover:bg-destructive/90"
                  onClick={() => remove(letter.id)}
                >
                  Delete letter
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </li>
      ))}
    </ul>
  );
}
