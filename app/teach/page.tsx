"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { ReplayChart } from "@/components/ReplayChart";
import { lecture, sampleAccuracy } from "@/data/course";
import { flagText } from "@/lib/flags";
import { actions, useStore } from "@/lib/store";
import { formatTime } from "@/lib/time";

export default function TeachPage() {
  const { concepts, published, questions } = useStore();
  // Flagged drafts first: those are the ones most likely to be wrong.
  const review = concepts
    .filter((c) => c.status === "review")
    .sort((a, b) => Number(b.flags.length > 0) - Number(a.flags.length > 0));
  const dismissed = concepts.filter((c) => c.status === "dismissed");
  const open = questions.filter((q) => !q.resolved);
  const termOf = (id: string) => concepts.find((c) => c.id === id)?.term ?? "Removed concept";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-soft">Class {lecture.number}</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{lecture.title}</h1>
          <p className="mt-2 text-soft">
            {published.length} concepts published, {review.length} to review, {open.length} open {open.length === 1 ? "question" : "questions"}
          </p>
        </div>
        <button type="button" className="btn-quiet" onClick={actions.resetDemo}>
          <RotateCcw aria-hidden className="size-4" />Reset demo
        </button>
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Review AI drafts</h2>
        <p className="mt-1 max-w-2xl text-soft">The model proposed these from the transcript. Students see nothing until you publish it.</p>
        {review.length === 0 ? (
          <p className="card mt-4 p-6">All drafts are reviewed. New ones appear here after the next lecture is processed.</p>
        ) : (
          <ul className="card mt-4 divide-y divide-line">
            {review.map((c) => (
              <li key={c.id} className="grid gap-x-6 gap-y-3 p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">{c.term}
                    <span className="ml-2 font-sans text-sm font-normal text-soft tabular-nums">{c.time === null ? "No timestamp" : formatTime(c.time)}</span>
                  </h3>
                  <p className="mt-1 line-clamp-2 max-w-3xl text-sm text-soft">{c.explanations.simple}</p>
                  {c.flags.length > 0 && (
                    <ul className="mt-2 flex flex-col items-start gap-1.5">
                      {c.flags.map((f) => (
                        <li key={f} className="flex items-start gap-2 rounded-md bg-marker-soft px-2 py-1 text-sm">
                          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />{flagText[f]}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn-quiet" onClick={() => actions.saveConcept(c.id, { status: "dismissed" })}
                    aria-label={`Dismiss ${c.term}`}>Dismiss</button>
                  <Link href={`/teach/${c.id}`} className="btn-primary" aria-label={`Review ${c.term}`}>Review</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        {dismissed.length > 0 && (
          <details className="mt-3">
            <summary className="text-sm font-medium text-pine">{dismissed.length} dismissed</summary>
            <ul className="mt-2 flex flex-wrap gap-2">
              {dismissed.map((c) => (
                <li key={c.id} className="flex items-center gap-2 rounded-lg border border-line bg-surface py-1 pr-1 pl-3 text-sm">
                  {c.term}
                  <button type="button" className="rounded-md px-2 py-0.5 font-medium text-pine hover:bg-tint" aria-label={`Restore ${c.term}`}
                    onClick={() => actions.saveConcept(c.id, { status: "review" })}>Restore</button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-xl font-semibold">Published concepts</h2>
          <p className="mt-1 mb-4 text-soft">Correct at the first quiz attempt. Sample data.</p>
          <ul className="card divide-y divide-line overflow-hidden">
            {published.map((c) => {
              const accuracy = sampleAccuracy[c.id];
              const weak = accuracy !== undefined && accuracy < 0.5;
              return (
                <li key={c.id}>
                  <Link href={`/teach/${c.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-tint sm:grid-cols-[1fr_9rem_3rem]">
                    <span>
                      <span className="font-medium">{c.term}</span>
                      <span className="ml-2 text-sm text-soft tabular-nums">{c.time !== null && formatTime(c.time)}</span>
                    </span>
                    <span className="hidden h-2 overflow-hidden rounded-sm bg-tint sm:block">
                      {accuracy !== undefined && <span className={`block h-full ${weak ? "bg-bad" : "bg-pine"}`} style={{ width: `${accuracy * 100}%` }} />}
                    </span>
                    <span className={`text-right text-sm tabular-nums ${weak ? "font-semibold text-bad" : ""}`}>
                      {accuracy === undefined ? "New" : `${Math.round(accuracy * 100)}%`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold">What students rewatch</h2>
            <p className="mt-1 mb-4 text-soft">Along the lecture. Sample data.</p>
            <div className="card p-5"><ReplayChart concepts={published} /></div>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Student questions</h2>
            <p className="mt-1 mb-4 text-soft">Questions sent from the student view arrive here.</p>
            <ul className="space-y-3">
              {questions.map((q) => (
                <li key={q.id} className={`card p-4 ${q.resolved ? "opacity-70" : ""}`}>
                  <p>{q.text}</p>
                  <div className="mt-2 flex items-end justify-between gap-3 text-sm text-soft">
                    <span>{q.author}, on {termOf(q.conceptId)} at {formatTime(q.time)}</span>
                    <button type="button" className="shrink-0 font-medium text-pine underline underline-offset-4" onClick={() => actions.toggleResolved(q.id)}>
                      {q.resolved ? "Reopen" : "Mark as answered"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
