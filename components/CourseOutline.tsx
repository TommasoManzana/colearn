import { Lock, Play } from "lucide-react";
import Link from "next/link";
import { lectures, OPEN_LECTURE } from "@/data/course";
import { formatDuration } from "@/lib/time";

/** Every class of the course. Only the open one is a link. */
export function CourseOutline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={compact ? "space-y-0.5" : "divide-y divide-line"}>
      {lectures.map((l) => {
        const open = l.number === OPEN_LECTURE;
        const body = (
          <>
            <span className={`w-6 shrink-0 text-right tabular-nums ${open ? "font-semibold" : ""}`}>{l.number}</span>
            <span className="min-w-0 flex-1">
              <span className={`block ${open ? "font-semibold" : ""}`}>{l.title}</span>
              {!compact && <span className="text-sm text-soft">{formatDuration(l.duration)}</span>}
            </span>
            {open ? (
              <Play aria-hidden className="size-4 shrink-0 fill-current" />
            ) : (
              <>
                <Lock aria-hidden className="size-4 shrink-0" />
                <span className="sr-only">Locked</span>
              </>
            )}
          </>
        );
        const row = `flex items-center gap-3 ${compact ? "rounded-lg px-2 py-2 text-sm" : "px-5 py-3.5"}`;
        return (
          <li key={l.number}>
            {open ? (
              <Link href="/learn" aria-current={compact ? "page" : undefined}
                className={`${row} text-pine-deep hover:bg-tint ${compact ? "bg-tint" : "bg-tint/60"}`}>
                {body}
              </Link>
            ) : (
              <div className={`${row} text-soft`} title="Locked in this demo">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
