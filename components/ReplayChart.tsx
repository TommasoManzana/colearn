"use client";

import { useState } from "react";
import { lecture, sampleReplays } from "@/data/course";
import { formatTime } from "@/lib/time";
import type { Concept } from "@/lib/types";

const SLICE = lecture.duration / sampleReplays.length;
const MAX = Math.max(...sampleReplays);
const PEAK = sampleReplays.indexOf(MAX);

/** Rewatches along the lecture, with the concept taught in each slice. */
export function ReplayChart({ concepts }: { concepts: Concept[] }) {
  const [hover, setHover] = useState(PEAK);
  const at = concepts.findLast((c) => c.time !== null && c.time <= (hover + 0.5) * SLICE);
  return (
    <div>
      <p className="text-sm" aria-live="polite">
        <b>{sampleReplays[hover]} rewatches per 100 students</b>
        <span className="text-soft"> from {formatTime(hover * SLICE)} to {formatTime((hover + 1) * SLICE)}{at && `, during ${at.term.toLowerCase()}`}</span>
      </p>
      <div className="mt-3 flex h-36 items-end border-b border-line" onMouseLeave={() => setHover(PEAK)}>
        {sampleReplays.map((value, i) => (
          <button key={i} type="button" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}
            aria-label={`${formatTime(i * SLICE)}: ${value} rewatches per 100 students`} className="flex h-full flex-1 items-end px-px">
            <span className={`w-full rounded-t-sm ${i === hover ? "bg-marker ring-1 ring-ink" : "bg-pine"}`} style={{ height: `${(value / MAX) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-soft tabular-nums">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f}>{formatTime(f * lecture.duration)}</span>)}
      </div>
    </div>
  );
}
