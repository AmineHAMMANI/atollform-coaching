"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql, first } from "@/lib/db";
import { requireMember } from "@/lib/auth/session";
import { todayParis } from "@/lib/format";
import type { ProgramDay } from "@/lib/types";
import { hasActiveSubscription } from "@/lib/member";

const finishSchema = z.object({
  programId: z.string().uuid(),
  dayIndex: z.number().int().min(0).max(6),
  startedAt: z.number().int(),
  sets: z.array(z.array(z.object({ kg: z.coerce.number().min(0).max(1000), reps: z.coerce.number().int().min(0).max(500), done: z.boolean() })).max(20)).max(30),
});

export async function finishWorkout(input: z.input<typeof finishSchema>): Promise<{ error?: string }> {
  const user = await requireMember();
  const parsed = finishSchema.safeParse(input);
  if (!parsed.success) return { error: "Séance invalide." };
  if (!(await hasActiveSubscription(user.id))) return { error: "Ton abonnement est terminé : la séance ne peut pas être enregistrée. Contacte la salle." };
  const w = parsed.data;
  // Le programme doit être celui du membre
  const program = await first<{ days: ProgramDay[] }>(sql()`SELECT days FROM programs WHERE id = ${w.programId} AND member_id = ${user.id}`);
  const day = program?.days[w.dayIndex];
  if (!day) return { error: "Programme introuvable." };
  const names = await sql()`SELECT id, name FROM exercises WHERE id = ANY(${day.items.map((i) => i.exerciseId)}::uuid[])`;
  const nameOf = new Map(names.map((r) => [r.id as string, r.name as string]));
  const exercises = day.items.map((i) => ({ exerciseId: i.exerciseId, name: nameOf.get(i.exerciseId) ?? "Exercice" }));
  const volume = w.sets.flat().filter((s) => s.done).reduce((a, s) => a + s.kg * s.reps, 0);
  const minutes = Math.min(300, Math.max(1, Math.round((Date.now() - w.startedAt) / 60000)));
  await sql()`
    INSERT INTO workout_logs (member_id, program_id, day_index, day_name, exercises, sets, duration_min, volume_kg)
    VALUES (${user.id}, ${w.programId}, ${w.dayIndex}, ${day.name}, ${JSON.stringify(exercises)}::jsonb, ${JSON.stringify(w.sets)}::jsonb, ${minutes}, ${volume})`;
  revalidatePath("/espace");
  return {};
}

export async function toggleMeal(index: number) {
  const user = await requireMember();
  if (!Number.isInteger(index) || index < 0 || index > 20) return;
  if (!(await hasActiveSubscription(user.id))) return;
  const day = todayParis();
  await sql()`
    INSERT INTO nutrition_days (member_id, day, meals_done) VALUES (${user.id}, ${day}, ARRAY[${index}]::int[])
    ON CONFLICT (member_id, day) DO UPDATE SET meals_done =
      CASE WHEN ${index} = ANY(nutrition_days.meals_done) THEN array_remove(nutrition_days.meals_done, ${index})
           ELSE array_append(nutrition_days.meals_done, ${index}) END`;
  revalidatePath("/espace/nutrition");
}

export async function setWater(glasses: number) {
  const user = await requireMember();
  const n = Math.max(0, Math.min(20, Math.round(glasses)));
  if (!(await hasActiveSubscription(user.id))) return;
  await sql()`
    INSERT INTO nutrition_days (member_id, day, water) VALUES (${user.id}, ${todayParis()}, ${n})
    ON CONFLICT (member_id, day) DO UPDATE SET water = ${n}`;
  revalidatePath("/espace/nutrition");
}

export async function addWeight(_: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  const user = await requireMember();
  const kg = Number(String(form.get("kg") ?? "").replace(",", "."));
  if (!(kg > 20 && kg < 400)) return { error: "Poids invalide." };
  await sql()`
    INSERT INTO weights (member_id, day, kg) VALUES (${user.id}, ${todayParis()}, ${kg})
    ON CONFLICT (member_id, day) DO UPDATE SET kg = ${kg}`;
  revalidatePath("/espace/progres");
  return {};
}
