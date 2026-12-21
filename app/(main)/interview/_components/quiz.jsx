"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import Thinking from "@/components/thinking";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import useFetch from "@/hooks/use-fetch";
import { play } from "@/lib/sound";
import { cn } from "@/lib/utils";
import QuizResult from "./quiz-result";

const CATEGORIES = [
  { value: "Technical", label: "Technical", text: "Skills and tools you use at work" },
  { value: "Behavioral", label: "Behavioral", text: "How you handle people and situations" },
  { value: "Industry", label: "Industry", text: "Trends, terms and how the business works" },
];
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

function Choices({ legend, children }) {
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-bold">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-3">{children}</div>
    </fieldset>
  );
}

function Choice({ name, value, selected, onSelect, label, text }) {
  return (
    <label
      className={cn(
        "shine cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 hover:scale-[0.98] active:scale-95 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        selected ? "border-primary bg-secondary" : "border-border hover:border-input"
      )}
    >
      <input type="radio" className="sr-only" name={name} value={value} checked={selected} onChange={() => onSelect(value)} />
      <span className="font-semibold">{label}</span>
      {text && <span className="mt-1 block text-sm text-muted-foreground">{text}</span>}
    </label>
  );
}

export default function Quiz({ field }) {
  const [category, setCategory] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState(null);

  const generate = useFetch(
    generateQuiz,
    "The quiz couldn't be created. Please try again in a moment."
  );
  const save = useFetch(
    saveQuizResult,
    "Your result wasn't saved. Press the button to try again."
  );

  const start = async () => {
    const created = await generate.run({ category, difficulty });
    if (!created) return;
    setAnswers([]);
    setCurrent(0);
    setChecked(false);
    setQuestions(created);
  };

  const next = async () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setChecked(false);
      return;
    }
    const saved = await save.run({ category, questions, answers });
    if (saved) setResult(saved);
  };

  if (generate.loading) {
    return (
      <Thinking
        title="Writing your quiz"
        messages={[`Choosing topics for ${field}`, "Writing the questions", "Checking the answers", "Nearly ready"]}
      />
    );
  }

  if (save.loading) {
    return (
      <Thinking
        title="Adding up your score"
        messages={["Going through your answers", "Working out what to study next"]}
      />
    );
  }

  if (result) {
    return (
      <div className="page">
        <h1 className="mb-6 text-3xl font-bold">Quiz results</h1>
        <QuizResult result={result}>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => {
                setResult(null);
                setQuestions(null);
              }}
            >
              Take another quiz
            </Button>
            <Button asChild variant="outline">
              <Link href="/interview">See my progress</Link>
            </Button>
          </div>
        </QuizResult>
      </div>
    );
  }

  if (!questions) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Set up your quiz</h1>
          <p className="mt-2 text-muted-foreground">Questions about {field}, one at a time.</p>
        </div>
        <Choices legend="What kind of questions?">
          {CATEGORIES.map((item) => (
            <Choice key={item.value} name="category" {...item} selected={category === item.value} onSelect={setCategory} />
          ))}
        </Choices>
        <Choices legend="How hard?">
          {DIFFICULTIES.map((value) => (
            <Choice key={value} name="difficulty" value={value} label={value} selected={difficulty === value} onSelect={setDifficulty} />
          ))}
        </Choices>
        <Button size="lg" onClick={start}>
          Start the quiz <ArrowRight />
        </Button>
      </div>
    );
  }

  const question = questions[current];
  const answer = answers[current];
  const isLast = current === questions.length - 1;

  return (
    <div>
      <div className="mb-8 space-y-3">
        <p className="font-medium text-muted-foreground">
          Question {current + 1} of {questions.length}
        </p>
        <Progress value={((current + (checked ? 1 : 0)) / questions.length) * 100} aria-label="Quiz progress" />
      </div>

      <div key={current} className="page">
        <h1 className="text-2xl leading-snug font-bold">{question.question}</h1>
        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answers">
          {question.options.map((option, index) => {
            const isRight = checked && option === question.correctAnswer;
            const isWrong = checked && option === answer && !isRight;
            return (
              <label
                key={option}
                className={cn(
                  "flex items-center gap-4 rounded-xl border-2 p-4 transition-all duration-200 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  !checked && "shine cursor-pointer hover:scale-[0.99] hover:border-input active:scale-[0.97]",
                  !checked && option === answer && "border-primary bg-secondary",
                  isRight && "border-success",
                  isWrong && "border-destructive"
                )}
              >
                <input
                  type="radio"
                  className="sr-only"
                  name="answer"
                  value={option}
                  checked={option === answer}
                  disabled={checked}
                  onChange={() =>
                    setAnswers((list) => {
                      const copy = [...list];
                      copy[current] = option;
                      return copy;
                    })
                  }
                />
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted font-bold">
                  {isRight ? (
                    <Check aria-label="Correct answer" className="size-5 text-success" />
                  ) : isWrong ? (
                    <X aria-label="Your answer, wrong" className="size-5 text-destructive" />
                  ) : (
                    "ABCD"[index]
                  )}
                </span>
                <span>{option}</span>
              </label>
            );
          })}
        </div>

        {checked && (
          <div role="status" className="page mt-6 rounded-xl bg-secondary p-5">
            <p className="font-bold">
              {answer === question.correctAnswer ? "That's right" : "Not quite"}
            </p>
            <p className="mt-1">{question.explanation}</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        {checked ? (
          <Button size="lg" onClick={next}>
            {isLast ? "See my results" : "Next question"} <ArrowRight />
          </Button>
        ) : (
          <Button size="lg" disabled={!answer}
            data-no-click-sound
            onClick={() => {
              setChecked(true);
              play(answer === question.correctAnswer ? "success" : "error");
            }}
          >
            Check answer
          </Button>
        )}
      </div>
    </div>
  );
}
