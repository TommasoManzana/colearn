"use client";

import type { ReactNode } from "react";
import type { Concept, Level } from "@/lib/types";
import { ConceptFigure } from "./Figures";
import { QuizCard } from "./QuizCard";
import { RichText } from "./RichText";

const LEVELS: { id: Level; name: string }[] = [
  { id: "simple", name: "Simple" },
  { id: "standard", name: "Standard" },
  { id: "advanced", name: "Advanced" },
];

export function LevelPicker({ level, onChange }: { level: Level; onChange: (level: Level) => void }) {
  return (
    <div role="group" aria-label="Level of detail" className="grid grid-cols-3 rounded-lg bg-tint p-1">
      {LEVELS.map((l) => (
        <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => onChange(l.id)}
          className={`rounded-md px-2 py-1.5 text-sm font-medium ${level === l.id ? "bg-pine text-white" : "text-pine-deep hover:bg-surface"}`}>
          {l.name}
        </button>
      ))}
    </div>
  );
}

/** The study notes for one concept, as shown to students and in the editor's preview. */
export function ConceptNotes({ concept, level, onLevel, answer, onAnswer, action }: {
  concept: Concept;
  level: Level;
  onLevel: (level: Level) => void;
  answer: number | null;
  onAnswer: (choice: number | null) => void;
  action?: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h2 className="text-2xl leading-snug font-semibold"><span className="highlight">{concept.term}</span></h2>
        {action}
      </div>
      <LevelPicker level={level} onChange={onLevel} />
      <RichText text={concept.explanations[level]} />
      <ConceptFigure key={concept.id} id={concept.id} />
      <QuizCard quiz={concept.quiz} answer={answer} onAnswer={onAnswer} />
      <p className="border-t border-line pt-3 text-sm text-soft">
        {concept.origin === "ai" ? "Drafted by AI, then edited by course staff." : "Written by course staff."}
      </p>
    </div>
  );
}
