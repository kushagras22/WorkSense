import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import Count from "@/components/count";
import { Progress } from "@/components/ui/progress";

export default function QuizResult({ result, children }) {
  const correct = result.questions.filter((q) => q.isCorrect).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="font-display text-6xl font-bold">
          <Count text={`${Math.round(result.quizScore)}%`} />
        </p>
        <p className="mt-1 mb-4 text-muted-foreground">
          <Count text={String(correct)} /> of {result.questions.length} correct
        </p>
        <Progress value={result.quizScore} aria-label="Score" />
      </div>

      {result.improvementTip && (
        <div className="flex gap-4 rounded-xl bg-secondary p-5">
          <Lightbulb className="size-6 shrink-0 text-primary" />
          <div>
            <p className="font-bold">What to work on next</p>
            <p className="mt-1">{result.improvementTip}</p>
          </div>
        </div>
      )}

      {children}

      <ol className="divide-y border-y">
        {result.questions.map((q, index) => (
          <li key={index} className="flex gap-4 py-5">
            {q.isCorrect ? (
              <CheckCircle2 aria-label="Correct" className="size-6 shrink-0 text-success" />
            ) : (
              <XCircle aria-label="Wrong" className="size-6 shrink-0 text-destructive" />
            )}
            <div className="min-w-0 space-y-1.5">
              <p className="font-semibold">{q.question}</p>
              {!q.isCorrect && (
                <p className="text-muted-foreground">You answered: {q.userAnswer || "nothing"}</p>
              )}
              <p>Answer: {q.answer}</p>
              <p className="text-muted-foreground">{q.explanation}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
