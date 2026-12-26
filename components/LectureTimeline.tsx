"use client";

import { chapters, lecture } from "@/data/course";
import { formatTime } from "@/lib/time";
import type { Concept } from "@/lib/types";

/** The whole lecture as one bar: chapters as segments, concepts as numbered pins. */
export function LectureTimeline({ concepts, activeId, position, onConcept, onSeek }: {
  concepts: Concept[];
  activeId?: string;
  position: number;
  onConcept: (concept: Concept) => void;
  onSeek: (time: number) => void;
}) {
  const total = lecture.duration;
  const current = chapters.findLastIndex((c) => c.start <= position);
  return (
    <div>
      <div className="relative mx-3 h-8">
        {concepts.map((c, i) => c.time !== null && (
          <button key={c.id} type="button" onClick={() => onConcept(c)}
            aria-label={`Go to ${c.term} at ${formatTime(c.time)}`} title={`${c.term}, ${formatTime(c.time)}`}
            style={{ left: `${(c.time / total) * 100}%` }}
            className={`absolute top-0 grid size-5 -translate-x-1/2 place-items-center rounded-full text-[11px] font-semibold tabular-nums after:absolute after:top-full after:h-2 after:w-0.5 after:bg-current sm:size-6 sm:text-xs ${
              c.id === activeId ? "z-10 bg-marker text-ink ring-2 ring-ink" : "bg-pine text-white after:bg-pine hover:bg-pine-deep"}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="mx-3 flex gap-0.5">
        {chapters.map((c, i) => {
          const end = chapters[i + 1]?.start ?? total;
          const filled = Math.min(1, Math.max(0, (position - c.start) / (end - c.start)));
          return (
            <button key={c.title} type="button" onClick={() => onSeek(c.start)} style={{ width: `${((end - c.start) / total) * 100}%` }}
              aria-label={`Chapter: ${c.title}, ${formatTime(c.start)}`} title={`${c.title}, ${formatTime(c.start)}`}
              className="group py-1.5">
              <span className="block h-2 overflow-hidden rounded-sm bg-line group-hover:bg-soft/40">
                <span className="block h-full bg-pine" style={{ width: `${filled * 100}%` }} />
              </span>
            </button>
          );
        })}
      </div>
      <p className="mx-3 flex justify-between gap-4 text-sm text-soft">
        <span>Chapter {current + 1} of {chapters.length}: <span className="text-ink">{chapters[current].title}</span></span>
        <span className="shrink-0 tabular-nums">{formatTime(position)} / {formatTime(total)}</span>
      </p>
    </div>
  );
}
