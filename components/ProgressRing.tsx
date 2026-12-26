export function ProgressRing({ done, total, size = 72 }: { done: number; total: number; size?: number }) {
  const r = 15.9155; // circumference of 100
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} role="img" aria-label={`${done} of ${total} concepts mastered`} className="shrink-0">
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-tint)" strokeWidth="4" />
      {done > 0 && (
        <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-pine)" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${(done / total) * 100} 100`} transform="rotate(-90 18 18)" />
      )}
      <text x="18" y="21.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--color-ink)">{done}/{total}</text>
    </svg>
  );
}
