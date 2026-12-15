import { notFound } from "next/navigation";
import { getMember, getProgram, listExercises } from "@/lib/data";
import { ProgramEditor } from "./ProgramEditor";

export const metadata = { title: "Programme" };

export default async function ProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const program = await getProgram(id);
  if (!program) notFound();
  const [exercises, member] = await Promise.all([listExercises(), program.memberId ? getMember(program.memberId) : null]);
  return <ProgramEditor program={program} exercises={exercises} member={member && { id: member.id, name: member.name, goal: member.goal, level: member.level }} />;
}
