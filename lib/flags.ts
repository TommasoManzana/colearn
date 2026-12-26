import type { Flag } from "./types";

export const flagText: Record<Flag, string> = {
  "possible-mishearing": "Nearly identical to a term said more often. The transcript may have misheard it.",
  "not-in-transcript": "Never said in the lecture, so it has no timestamp.",
  "single-mention": "Said only once in the whole lecture.",
  "closing-remarks-only": "Only comes up in the closing minutes, as further reading.",
};
