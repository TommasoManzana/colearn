"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

export function Header() {
  const teaching = usePathname().startsWith("/teach");
  const { concepts } = useStore();
  const waiting = concepts.filter((c) => c.status === "review").length;

  const tab = (active: boolean) =>
    `flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${active ? "bg-surface text-ink" : "text-white/85 hover:text-white"}`;

  return (
    <header className="sticky top-0 z-30 bg-pine text-white">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="font-display text-xl font-bold tracking-tight focus-visible:outline-white">
          Co<span className="bg-marker px-0.5 text-ink">Learn</span>
        </Link>
        <nav aria-label="Switch view" className="flex rounded-lg bg-pine-deep p-1">
          <Link href="/" aria-current={!teaching ? "true" : undefined} className={tab(!teaching)}>Student</Link>
          <Link href="/teach" aria-current={teaching ? "true" : undefined} className={tab(teaching)}>
            Professor
            {waiting > 0 && (
              <span className="rounded-full bg-marker px-1.5 text-xs font-semibold text-ink">
                {waiting}<span className="sr-only"> waiting for review</span>
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
