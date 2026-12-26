"use client";

import { Check, X } from "lucide-react";
import type { Quiz } from "@/lib/types";

export function QuizCard({ quiz, answer, onAnswer }: {
  quiz: Quiz;
  answer: number | null;
  onAnswer: (choice: number | null) => void;
}) {
  const answered = answer !== null;
  const right = answer === quiz.correctAnswer;
  return (
    <section>
      <h3 className="font-semibold">Check yourself</h3>
      <p className="mt-1">{quiz.question}</p>
      <ul className="mt-3 space-y-2">
        {quiz.options.map((option, i) => {
          const isRight = answered && i === quiz.correctAnswer;
          const isWrong = answered && i === answer && !right;
          return (
            <li key={i}>
              <button type="button" disabled={answered} onClick={() => onAnswer(i)}
                className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                  isRight ? "border-good bg-tint font-medium"
                  : isWrong ? "border-bad bg-bad-soft"
                  : answered ? "border-line text-soft"
                  : "border-line hover:border-pine hover:bg-tint"}`}>
                <span className="flex-1">{option}</span>
                {isRight && <Check aria-label="Correct answer" className="size-4 shrink-0 text-good" />}
                {isWrong && <X aria-label="Your answer" className="size-4 shrink-0 text-bad" />}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {answered && (
          <div className="mt-3 text-sm">
            <p><b>{right ? "Correct." : "Not quite."}</b> {quiz.why}</p>
            <button type="button" className="mt-2 font-medium text-pine underline underline-offset-4" onClick={() => onAnswer(null)}>
              Try again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
