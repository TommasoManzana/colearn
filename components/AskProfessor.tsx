"use client";

import { useState, type FormEvent } from "react";
import { actions } from "@/lib/store";
import { formatTime } from "@/lib/time";

export function AskProfessor({ conceptId, time }: { conceptId: string; time: number }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    actions.ask(conceptId, time, text.trim());
    setText("");
    setSent(true);
  }

  return (
    <form onSubmit={submit} className="mt-5 rounded-xl bg-tint p-4">
      <label htmlFor="question" className="font-semibold">Still unclear?</label>
      <textarea id="question" rows={2} value={text} className="field mt-2" placeholder="Ask your professor"
        onChange={(e) => { setText(e.target.value); setSent(false); }} />
      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
        <span aria-live="polite">{sent ? "Sent. It is now in the professor view." : `Linked to ${formatTime(time)} in the video.`}</span>
        <button className="btn-primary" disabled={!text.trim()}>Send question</button>
      </div>
    </form>
  );
}
