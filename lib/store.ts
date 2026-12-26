"use client";

import { useMemo, useSyncExternalStore } from "react";
import { seedConcepts } from "@/data/concepts";
import { sampleQuestions } from "@/data/course";
import type { Concept, Level, Question } from "./types";

/**
 * The demo has no backend. Both views share this state, saved in localStorage,
 * so what the professor publishes is what the student sees.
 */
interface State {
  edits: Record<string, Partial<Concept>>;
  /** Latest quiz answer per concept. */
  answers: Record<string, number>;
  questions: Question[];
  position: number;
  level: Level;
}

const KEY = "colearn";
const initial: State = {
  edits: {},
  answers: {},
  questions: sampleQuestions,
  position: 0,
  level: "simple",
};

let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (!state) {
    try {
      state = { ...initial, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    } catch {
      state = initial;
    }
  }
  return state!;
}

function write(patch: Partial<State>) {
  state = { ...read(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage is blocked or full: keep working in memory.
  }
  listeners.forEach((notify) => notify());
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  state = null;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function useStore() {
  const current = useSyncExternalStore(subscribe, read, () => initial);

  const concepts = useMemo(
    () =>
      seedConcepts
        .map((c) => ({ ...c, ...current.edits[c.id] }))
        .sort((a, b) => (a.time ?? Infinity) - (b.time ?? Infinity)),
    [current.edits],
  );
  const published = useMemo(() => concepts.filter((c) => c.status === "published"), [concepts]);
  const mastered = published.filter((c) => current.answers[c.id] === c.quiz.correctAnswer).length;

  return { ...current, concepts, published, mastered };
}

export const actions = {
  saveConcept(id: string, patch: Partial<Concept>) {
    const { edits, answers } = read();
    const nextAnswers = { ...answers };
    // An answer to an older version of the quiz no longer means anything.
    if (patch.quiz) delete nextAnswers[id];
    write({ edits: { ...edits, [id]: { ...edits[id], ...patch } }, answers: nextAnswers });
  },
  answer(id: string, choice: number | null) {
    const { [id]: _removed, ...answers } = read().answers;
    write({ answers: choice === null ? answers : { ...answers, [id]: choice } });
  },
  ask(conceptId: string, time: number, text: string) {
    const question: Question = {
      id: `q-${Date.now()}`,
      conceptId,
      time,
      text,
      author: "You (student view)",
      resolved: false,
    };
    write({ questions: [question, ...read().questions] });
  },
  toggleResolved(id: string) {
    write({
      questions: read().questions.map((q) => (q.id === id ? { ...q, resolved: !q.resolved } : q)),
    });
  },
  setPosition: (position: number) => write({ position }),
  setLevel: (level: Level) => write({ level }),
  resetDemo: () => write(initial),
};
