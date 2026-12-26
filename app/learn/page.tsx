import { Lesson } from "./Lesson";

export default async function LearnPage({ searchParams }: { searchParams: Promise<{ concept?: string | string[] }> }) {
  const { concept } = await searchParams;
  return <Lesson initialConcept={typeof concept === "string" ? concept : undefined} />;
}
