"use client";

import { CheckCircle2, Circle, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseOutline } from "@/components/CourseOutline";
import { ProgressRing } from "@/components/ProgressRing";
import { course, lecture, lectures } from "@/data/course";
import { useStore } from "@/lib/store";
import { formatDuration, formatTime } from "@/lib/time";

export default function CoursePage() {
  const { published, mastered, answers, position } = useStore();
  const started = position > 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{course.title}</h1>
        <p className="mt-3 text-lg text-soft">
          {lectures.length} classes by {course.lecturer}, {course.institution}. Each video comes with short
          concept notes, figures you can play with, and a quiz question for every idea.
        </p>
      </div>

      <Link href="/learn" className="card group mt-8 grid overflow-hidden transition-colors hover:border-pine md:grid-cols-[1.1fr_1fr]">
        <div className="relative aspect-video overflow-hidden bg-white">
          <Image src={`https://i.ytimg.com/vi/${lecture.youtubeId}/maxresdefault.jpg`} alt="" fill priority sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
          {started && (
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-line">
              <div className="h-full bg-pine" style={{ width: `${(position / lecture.duration) * 100}%` }} />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center gap-4 p-6 lg:p-8">
          <div>
            <p className="text-soft">Class {lecture.number}, {formatDuration(lecture.duration)}</p>
            <h2 className="mt-1 text-2xl font-semibold lg:text-3xl">{lecture.title}</h2>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing done={mastered} total={published.length} />
            <p className="text-soft">{mastered === published.length ? "All concepts mastered." : "Concepts mastered. Answer a quiz correctly to add one."}</p>
          </div>
          <span className="btn-primary self-start group-hover:bg-pine-deep">
            <Play aria-hidden className="size-4 fill-current" />
            {started ? `Resume at ${formatTime(position)}` : "Start class"}
          </span>
        </div>
      </Link>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <h2 className="text-xl font-semibold">Classes</h2>
          <p className="mt-1 mb-4 text-soft">Class {lecture.number} is open. The others are locked in this demo.</p>
          <div className="card overflow-hidden"><CourseOutline /></div>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Concepts in class {lecture.number}</h2>
          <p className="mt-1 mb-4 text-soft">In the order they come up.</p>
          <ul className="card divide-y divide-line overflow-hidden">
            {published.map((c) => (
              <li key={c.id}>
                <Link href={`/learn?concept=${c.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-tint">
                  {answers[c.id] === c.quiz.correctAnswer
                    ? <CheckCircle2 aria-label="Mastered" className="size-5 shrink-0 text-good" />
                    : <Circle aria-label="Not mastered yet" className="size-5 shrink-0 text-line" />}
                  <span className="flex-1">{c.term}</span>
                  {c.time !== null && <span className="text-sm text-soft tabular-nums">{formatTime(c.time)}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
