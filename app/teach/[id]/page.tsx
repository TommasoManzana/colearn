import { notFound } from "next/navigation";
import { seedConcepts } from "@/data/concepts";
import { EditorLoader } from "./Editor";

export function generateStaticParams() {
  return seedConcepts.map((c) => ({ id: c.id }));
}

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!seedConcepts.some((c) => c.id === id)) notFound();
  return <EditorLoader id={id} />;
}
