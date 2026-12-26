export type Level = "simple" | "standard" | "advanced";
export type Status = "published" | "review" | "dismissed";
export type Flag =
  | "not-in-transcript"
  | "single-mention"
  | "closing-remarks-only"
  | "possible-mishearing";

export interface Quiz {
  question: string;
  options: string[];
  correctAnswer: number;
  /** Shown after answering. */
  why?: string;
}

export interface Concept {
  id: string;
  term: string;
  /** Second of the lecture where the concept is taught; null if never found. */
  time: number | null;
  mentions: number[];
  status: Status;
  /** Who proposed the concept: the pipeline, or course staff filling a gap. */
  origin: "ai" | "staff";
  explanations: Record<Level, string>;
  quiz: Quiz;
  flags: Flag[];
}

export interface Lecture {
  number: number;
  title: string;
  duration: number;
  youtubeId: string;
}

export interface Chapter {
  title: string;
  start: number;
}

export interface Question {
  id: string;
  conceptId: string;
  time: number;
  text: string;
  author: string;
  resolved: boolean;
}
