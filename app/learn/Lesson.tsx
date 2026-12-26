"use client";

import { CheckCircle2, ChevronLeft, ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { AskProfessor } from "@/components/AskProfessor";
import { ConceptNotes } from "@/components/ConceptNotes";
import { CourseOutline } from "@/components/CourseOutline";
import { LecturePlayer, type PlayerHandle } from "@/components/LecturePlayer";
import { LectureTimeline } from "@/components/LectureTimeline";
import { ProgressRing } from "@/components/ProgressRing";
import { course, lecture } from "@/data/course";
import { actions, useStore } from "@/lib/store";
import { formatTime } from "@/lib/time";
import type { Concept } from "@/lib/types";

const SAVE_EVERY = 5;

export function Lesson({ initialConcept }: { initialConcept?: string }) {
  const { published, mastered, answers, level, position } = useStore();
  const player = useRef<PlayerHandle>(null);
  const [time, setTime] = useState<number | null>(null);
  const [chosen, setChosen] = useState(initialConcept);
  const [follow, setFollow] = useState(true);
  const reached = useRef<string | undefined>(undefined);

  const now = time ?? position;
  const conceptAt = (t: number) => published.findLast((c) => c.time !== null && c.time <= t);
  const active: Concept | undefined = published.find((c) => c.id === chosen) ?? conceptAt(now) ?? published[0];
  const index = active ? published.indexOf(active) : -1;

  function seek(to: number) {
    reached.current = conceptAt(to)?.id;
    setTime(to);
    actions.setPosition(Math.floor(to));
    player.current?.seek(to);
  }

  function watch(concept: Concept) {
    setChosen(concept.id);
    if (concept.time !== null) seek(concept.time);
  }

  function openChapter(start: number) {
    if (follow) setChosen(conceptAt(start)?.id ?? chosen);
    seek(start);
  }

  function onTime(t: number, playing: boolean) {
    setTime(t);
    if (Math.abs(t - position) >= (playing ? SAVE_EVERY : 1)) actions.setPosition(Math.floor(t));
    // Switch notes only when playback crosses into a new concept, so that a
    // concept the student picked by hand stays open until then.
    const here = conceptAt(t)?.id;
    if (here !== reached.current) {
      reached.current = here;
      if (follow && here && playing) setChosen(here);
    }
  }

  function startAt(): number {
    const linked = published.find((c) => c.id === initialConcept)?.time;
    const saved = position < lecture.duration - 5 ? position : 0;
    const start = linked ?? saved;
    reached.current = conceptAt(start)?.id;
    setTime(start);
    return start;
  }

  if (!active) {
    return <main className="mx-auto max-w-xl px-4 py-16 text-soft">No concepts are published for this class yet.</main>;
  }

  return (
    <main className="mx-auto grid max-w-[1500px] grid-cols-[minmax(0,1fr)] items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] 2xl:grid-cols-[250px_minmax(0,1fr)_420px]">
      <nav aria-label="Classes" className="sticky top-20 hidden 2xl:block">
        <Link href="/" className="mb-3 flex items-center gap-1 px-2 font-semibold hover:underline">
          <ChevronLeft aria-hidden className="size-4" />{course.title}
        </Link>
        <CourseOutline compact />
      </nav>

      <div className="min-w-0 lg:sticky lg:top-20">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-sm text-soft hover:underline 2xl:hidden">{course.title}</Link>
            <h1 className="text-2xl font-semibold sm:text-3xl">{lecture.number}. {lecture.title}</h1>
          </div>
          <ProgressRing done={mastered} total={published.length} size={56} />
        </div>

        {/* Width is capped so that the timeline stays on screen below the video. */}
        <LecturePlayer ref={player} startAt={startAt} onTime={onTime} className="mx-auto max-w-[calc((100vh-15rem)*16/9)] rounded-2xl" />

        <div className="mt-4">
          <LectureTimeline concepts={published} activeId={active.id} position={now} onConcept={watch} onSeek={openChapter} />
        </div>

        <section className="mt-6">
          <h2 className="text-lg font-semibold">Concepts</h2>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {published.map((c, i) => (
              <li key={c.id}>
                <button type="button" onClick={() => setChosen(c.id)} aria-current={c.id === active.id ? "true" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm ${
                    c.id === active.id ? "border-ink bg-marker-soft" : "border-line bg-surface hover:bg-tint"}`}>
                  <span className="w-5 text-right font-semibold tabular-nums">{i + 1}</span>
                  <span className="flex-1">{c.term}</span>
                  {answers[c.id] === c.quiz.correctAnswer
                    ? <CheckCircle2 aria-label="Mastered" className="size-4 shrink-0 text-good" />
                    : c.time !== null && <span className="text-soft tabular-nums">{formatTime(c.time)}</span>}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <aside aria-label="Concept notes" className="card p-5">
        <div className="mb-4 flex items-center justify-between text-sm text-soft">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-pine" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
            Follow the video
          </label>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Previous concept" disabled={index === 0} onClick={() => setChosen(published[index - 1].id)}
              className="rounded-md p-1.5 text-ink hover:bg-tint disabled:opacity-30"><ChevronLeft className="size-4" /></button>
            <span className="tabular-nums">{index + 1} of {published.length}</span>
            <button type="button" aria-label="Next concept" disabled={index === published.length - 1} onClick={() => setChosen(published[index + 1].id)}
              className="rounded-md p-1.5 text-ink hover:bg-tint disabled:opacity-30"><ChevronRight className="size-4" /></button>
          </div>
        </div>
        <ConceptNotes
          concept={active} level={level} onLevel={actions.setLevel}
          answer={answers[active.id] ?? null} onAnswer={(choice) => actions.answer(active.id, choice)}
          action={active.time !== null && (
            <button type="button" className="btn-quiet" onClick={() => watch(active)}>
              <Play aria-hidden className="size-3.5 fill-current" />Watch from {formatTime(active.time)}
            </button>
          )}
        />
        <AskProfessor key={active.id} conceptId={active.id} time={Math.floor(now)} />
      </aside>
    </main>
  );
}
