import { sql, first } from "@/lib/db";
import { getMember, getProgram, listExercises } from "@/lib/data";
import type { Program } from "@/lib/types";

/** Programme du membre connecté et index de la prochaine séance (celle qui suit la dernière faite). */
export async function myProgram(userId: string) {
  const member = await getMember(userId);
  const program: Program | null = member?.programId ? await getProgram(member.programId) : null;
  let next = 0;
  if (program && program.days.length) {
    const last = await first<{ day_index: number }>(
      sql()`SELECT day_index FROM workout_logs WHERE member_id = ${userId} AND program_id = ${program.id} ORDER BY finished_at DESC LIMIT 1`
    );
    next = last ? (last.day_index + 1) % program.days.length : 0;
  }
  return { member, program, next };
}

export async function exerciseMap() {
  return new Map((await listExercises()).map((e) => [e.id, e]));
}

export function estimateMinutes(items: { sets: number; rest: number }[]) {
  return Math.round(items.reduce((a, it) => a + it.sets * (45 + (Number(it.rest) || 0)), 0) / 60);
}
