"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import Count from "@/components/count";
import LocalDate from "@/components/local-date";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import QuizResult from "./quiz-result";

export default function QuizList({ quizzes }) {
  const [selected, setSelected] = useState(null);

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-2xl font-bold">Past quizzes</h2>
      <ul className="lift-group space-y-3">
        {quizzes.map((quiz) => (
          <li key={quiz.id}>
            <button
              type="button"
              onClick={() => setSelected(quiz)}
              className="lift lift-row group relative flex w-full items-center gap-5 rounded-xl border bg-card p-5 text-left"
            >
              <span className="w-16 shrink-0 font-display text-2xl font-bold">
                <Count text={`${Math.round(quiz.quizScore)}%`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  {quiz.category},{" "}
                  <span className="font-normal text-muted-foreground">
                    <LocalDate date={quiz.createdAt} pattern="d MMM yyyy, HH:mm" />
                  </span>
                </span>
                {quiz.improvementTip && (
                  <span className="mt-1 line-clamp-2 text-muted-foreground">
                    {quiz.improvementTip}
                  </span>
                )}
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Quiz results</DialogTitle>
            <DialogDescription>{selected?.category} quiz</DialogDescription>
          </DialogHeader>
          {selected && <QuizResult result={selected} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}
