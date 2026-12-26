"use client";

import { AlertTriangle, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import { ConceptNotes, LevelPicker } from "@/components/ConceptNotes";
import { LecturePlayer, type PlayerHandle } from "@/components/LecturePlayer";
import { RichText } from "@/components/RichText";
import { aiDrafts } from "@/data/concepts";
import { lecture } from "@/data/course";
import { flagText } from "@/lib/flags";
import { actions, useStore } from "@/lib/store";
import { formatTime, parseTime } from "@/lib/time";
import type { Concept, Level } from "@/lib/types";

const noop = () => () => {};

/** Waits for saved edits to load, so the form starts from the right version. */
export function EditorLoader({ id }: { id: string }) {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const concept = useStore().concepts.find((c) => c.id === id);
  return ready && concept ? <Editor key={id} saved={concept} /> : <main className="min-h-screen" />;
}

function problemsWith(c: Concept, timeText: string): string[] {
  const time = parseTime(timeText);
  const options = c.quiz.options.map((o) => o.trim());
  return [
    !c.term.trim() && "Give the concept a name.",
    (time === null || time > lecture.duration) && `Set a time between 0:00 and ${formatTime(lecture.duration)}, such as 45:55.`,
    Object.values(c.explanations).some((t) => !t.trim()) && "Fill in all three explanations.",
    !c.quiz.question.trim() && "Write a quiz question.",
    options.some((o) => !o) && "Fill in every quiz option.",
    new Set(options).size < options.length && "Make every quiz option different.",
  ].filter((p): p is string => Boolean(p));
}

function Editor({ saved }: { saved: Concept }) {
  const router = useRouter();
  const player = useRef<PlayerHandle>(null);
  const [draft, setDraft] = useState(saved);
  const [timeText, setTimeText] = useState(saved.time === null ? "" : formatTime(saved.time));
  const [level, setLevel] = useState<Level>("simple");
  const [answer, setAnswer] = useState<number | null>(null);
  const [problems, setProblems] = useState<string[]>([]);

  const original = aiDrafts.find((d) => d.id === saved.id);
  const showOriginal = original && original.explanations[level] !== draft.explanations[level];
  const setQuiz = (patch: Partial<Concept["quiz"]>) => {
    setDraft({ ...draft, quiz: { ...draft.quiz, ...patch } });
    setAnswer(null);
  };

  function publish() {
    const found = problemsWith(draft, timeText);
    setProblems(found);
    if (found.length > 0) return;
    const { term, explanations, quiz } = draft;
    const quizChanged = JSON.stringify(quiz) !== JSON.stringify(saved.quiz);
    actions.saveConcept(saved.id, {
      term: term.trim(), explanations, time: parseTime(timeText), status: "published", ...(quizChanged && { quiz }),
    });
    router.push("/teach");
  }

  function dismiss() {
    actions.saveConcept(saved.id, { status: "dismissed" });
    router.push("/teach");
  }

  return (
    <main className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6">
      <div className="sticky top-14 z-20 -mx-4 border-b border-line bg-page px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/teach" className="flex items-center gap-1 font-medium hover:underline">
            <ChevronLeft aria-hidden className="size-4" />All concepts
          </Link>
          <div className="flex gap-2">
            <button type="button" className="btn-quiet" onClick={dismiss}>{saved.status === "published" ? "Unpublish" : "Dismiss"}</button>
            <button type="button" className="btn-primary" onClick={publish}>{saved.status === "published" ? "Save changes" : "Publish"}</button>
          </div>
        </div>
        <div role="alert">
          {problems.length > 0 && (
            <ul className="mt-3 list-disc rounded-lg bg-bad-soft py-2 pr-3 pl-7 text-sm text-bad">
              {problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-8">
          <h1 className="text-3xl font-bold tracking-tight">{saved.status === "published" ? "Edit" : "Review"}: {saved.term}</h1>

          {saved.status !== "published" && saved.flags.length > 0 && (
            <ul className="space-y-2">
              {saved.flags.map((f) => (
                <li key={f} className="flex items-start gap-2 rounded-lg bg-marker-soft px-3 py-2">
                  <AlertTriangle aria-hidden className="mt-1 size-4 shrink-0" />{flagText[f]}
                </li>
              ))}
            </ul>
          )}

          <section className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label htmlFor="term" className="mb-1 block font-medium">Name</label>
                <input id="term" className="field" value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value })} />
              </div>
              <div>
                <label htmlFor="time" className="mb-1 block font-medium">Taught at</label>
                <div className="flex gap-2">
                  <input id="time" className="field tabular-nums" placeholder="45:55" value={timeText} onChange={(e) => setTimeText(e.target.value)} />
                  <button type="button" className="btn-quiet shrink-0" onClick={() => setTimeText(formatTime(player.current?.time() ?? 0))}>
                    Use video time
                  </button>
                </div>
              </div>
              {saved.mentions.length > 0 && (
                <div>
                  <p className="mb-1 font-medium">Said at</p>
                  <div className="flex flex-wrap gap-1.5">
                    {saved.mentions.slice(0, 12).map((m) => (
                      <button key={m} type="button" className="rounded-md bg-tint px-2 py-1 text-sm text-pine-deep tabular-nums hover:bg-marker-soft"
                        aria-label={`Play from ${formatTime(m)}`}
                        onClick={() => player.current?.seek(Math.max(0, m - 5))}>
                        {formatTime(m)}
                      </button>
                    ))}
                    {saved.mentions.length > 12 && <span className="px-1 py-1 text-sm text-soft">and {saved.mentions.length - 12} more</span>}
                  </div>
                </div>
              )}
            </div>
            <LecturePlayer ref={player} className="self-start rounded-xl" />
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Explanation</h2>
            <LevelPicker level={level} onChange={setLevel} />
            <textarea aria-label={`${level} explanation`} rows={level === "simple" ? 5 : 14} className="field leading-relaxed" value={draft.explanations[level]}
              onChange={(e) => setDraft({ ...draft, explanations: { ...draft.explanations, [level]: e.target.value } })} />
            <p className="text-sm text-soft">Supports **bold**, lists, and LaTeX between $ signs.</p>
            {showOriginal && (
              <details className="card p-4">
                <summary className="font-medium text-pine">Compare with the AI draft</summary>
                <div className="mt-3 max-h-96 overflow-y-auto text-sm text-soft"><RichText text={original.explanations[level]} /></div>
              </details>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Quiz</h2>
            <div>
              <label htmlFor="quiz" className="mb-1 block font-medium">Question</label>
              <textarea id="quiz" rows={2} className="field" value={draft.quiz.question} onChange={(e) => setQuiz({ question: e.target.value })} />
            </div>
            <fieldset className="space-y-2">
              <legend className="mb-1 font-medium">Options, with the correct one selected</legend>
              {draft.quiz.options.map((option, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input type="radio" name="correct" className="size-4 shrink-0 accent-pine" aria-label={`Option ${i + 1} is correct`}
                    checked={draft.quiz.correctAnswer === i} onChange={() => setQuiz({ correctAnswer: i })} />
                  <input className="field" aria-label={`Option ${i + 1}`} value={option}
                    onChange={(e) => setQuiz({ options: draft.quiz.options.map((o, j) => (j === i ? e.target.value : o)) })} />
                </div>
              ))}
            </fieldset>
            <div>
              <label htmlFor="why" className="mb-1 block font-medium">Why this is the answer</label>
              <textarea id="why" rows={2} className="field" placeholder="Shown after the student answers" value={draft.quiz.why ?? ""} onChange={(e) => setQuiz({ why: e.target.value })} />
            </div>
          </section>
        </div>

        <aside aria-label="Student preview" className="lg:sticky lg:top-36">
          <h2 className="mb-3 text-lg font-semibold">What students will see</h2>
          <div className="card max-h-[calc(100vh-13rem)] overflow-y-auto p-5">
            <ConceptNotes concept={draft} level={level} onLevel={setLevel} answer={answer} onAnswer={setAnswer} />
          </div>
        </aside>
      </div>
    </main>
  );
}
