import { sql, rows, first } from "@/lib/db";
import type { Exercise, Member, NutritionPlan, Program, WorkoutLog } from "@/lib/types";

// Lectures en base. Les écritures sont dans les server actions (app/coach/actions.ts, app/espace/actions.ts).

type R = Record<string, any>;

/** Colonne SQL `date` → "YYYY-MM-DD" (le driver peut renvoyer une chaîne ou une Date à minuit local). */
function dayString(v: unknown): string | null {
  if (!v) return null;
  if (v instanceof Date) return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(v.getDate()).padStart(2, "0")}`;
  return String(v).slice(0, 10);
}

const toExercise = (r: R): Exercise => ({
  id: r.id,
  name: r.name,
  muscle: r.muscle,
  equipment: r.equipment,
  cues: r.cues,
  mediaUrl: r.media_url,
  mediaType: r.media_type,
});
const toProgram = (r: R): Program => ({
  id: r.id,
  name: r.name,
  goal: r.goal,
  weeks: r.weeks,
  memberId: r.member_id,
  days: r.days ?? [],
});
const toPlan = (r: R): NutritionPlan => ({
  id: r.id,
  name: r.name,
  memberId: r.member_id,
  kcal: r.kcal,
  protein: r.protein,
  carbs: r.carbs,
  fat: r.fat,
  meals: r.meals ?? [],
  tips: r.tips,
});
const toMember = (r: R): Member => ({
  id: r.id,
  email: r.email,
  name: r.name,
  phone: r.phone,
  goal: r.goal,
  level: r.level,
  coachNote: r.coach_note,
  programId: r.program_id,
  nutritionId: r.nutrition_id,
  subscriptionEnd: dayString(r.subscription_end),
  disabled: !!r.disabled_at,
});
const toLog = (r: R): WorkoutLog => ({
  id: r.id,
  programId: r.program_id,
  dayIndex: r.day_index,
  dayName: r.day_name,
  exercises: r.exercises ?? [],
  sets: r.sets ?? [],
  durationMin: r.duration_min,
  volumeKg: Number(r.volume_kg),
  finishedAt: new Date(r.finished_at).toISOString(),
});

// ─── Exercices ───
export async function listExercises(): Promise<Exercise[]> {
  return (await rows<R>(sql()`SELECT * FROM exercises ORDER BY muscle, name`)).map(toExercise);
}

// ─── Programmes ───
export async function getProgram(id: string): Promise<Program | null> {
  const r = await first<R>(sql()`SELECT * FROM programs WHERE id = ${id}`);
  return r ? toProgram(r) : null;
}
export async function listTemplates(): Promise<Program[]> {
  return (await rows<R>(sql()`SELECT * FROM programs WHERE member_id IS NULL ORDER BY name`)).map(toProgram);
}

// ─── Nutrition ───
export async function getPlan(id: string): Promise<NutritionPlan | null> {
  const r = await first<R>(sql()`SELECT * FROM nutrition_plans WHERE id = ${id}`);
  return r ? toPlan(r) : null;
}
export async function listPlanTemplates(): Promise<NutritionPlan[]> {
  return (await rows<R>(sql()`SELECT * FROM nutrition_plans WHERE member_id IS NULL ORDER BY name`)).map(toPlan);
}

// ─── Membres ───
export interface MemberRow extends Member {
  programName: string | null;
  programDays: number;
  planName: string | null;
  planKcal: number | null;
  lastWorkout: string | null;
  workouts7d: number;
}
export async function listMembers(): Promise<MemberRow[]> {
  const list = await rows<R>(sql()`
    SELECT u.*, p.name AS program_name, COALESCE(jsonb_array_length(p.days), 0) AS program_days,
           n.name AS plan_name, n.kcal AS plan_kcal,
           (SELECT max(finished_at) FROM workout_logs w WHERE w.member_id = u.id) AS last_workout,
           (SELECT count(*)::int FROM workout_logs w WHERE w.member_id = u.id AND w.finished_at > now() - interval '7 days') AS workouts_7d
    FROM users u
    LEFT JOIN programs p ON p.id = u.program_id
    LEFT JOIN nutrition_plans n ON n.id = u.nutrition_id
    WHERE u.role = 'member' AND u.deleted_at IS NULL
    ORDER BY u.name`);
  return list.map((r) => ({
    ...toMember(r),
    programName: r.program_name,
    programDays: r.program_days,
    planName: r.plan_name,
    planKcal: r.plan_kcal,
    lastWorkout: r.last_workout ? new Date(r.last_workout).toISOString() : null,
    workouts7d: r.workouts_7d,
  }));
}
export async function getMember(id: string): Promise<Member | null> {
  const r = await first<R>(sql()`SELECT * FROM users WHERE id = ${id} AND role = 'member' AND deleted_at IS NULL`);
  return r ? toMember(r) : null;
}

export async function memberLogs(memberId: string, limit = 50): Promise<WorkoutLog[]> {
  return (
    await rows<R>(sql()`SELECT * FROM workout_logs WHERE member_id = ${memberId} ORDER BY finished_at DESC LIMIT ${limit}`)
  ).map(toLog);
}

export async function memberWeights(memberId: string): Promise<{ day: string; kg: number }[]> {
  const list = await rows<R>(sql()`
    SELECT to_char(day, 'YYYY-MM-DD') AS day, kg FROM weights WHERE member_id = ${memberId} ORDER BY day DESC LIMIT 12`);
  return list.reverse().map((r) => ({ day: r.day, kg: Number(r.kg) }));
}

export async function nutritionDay(memberId: string, day: string): Promise<{ mealsDone: number[]; water: number }> {
  const r = await first<R>(sql()`SELECT meals_done, water FROM nutrition_days WHERE member_id = ${memberId} AND day = ${day}`);
  return { mealsDone: r?.meals_done ?? [], water: r?.water ?? 0 };
}

/** Meilleure charge soulevée par exercice (séries validées). */
export async function personalBests(memberId: string): Promise<{ name: string; kg: number }[]> {
  const list = await rows<R>(sql()`
    SELECT e.value->>'name' AS name, max((s.value->>'kg')::numeric) AS kg
    FROM workout_logs w
    CROSS JOIN LATERAL jsonb_array_elements(w.exercises) WITH ORDINALITY AS e(value, i)
    CROSS JOIN LATERAL jsonb_array_elements(w.sets -> (e.i::int - 1)) AS s(value)
    WHERE w.member_id = ${memberId} AND (s.value->>'done')::boolean
    GROUP BY 1 HAVING max((s.value->>'kg')::numeric) > 0
    ORDER BY 2 DESC LIMIT 20`);
  return list.map((r) => ({ name: r.name, kg: Number(r.kg) }));
}

export async function coachStats() {
  return first<{ members: number; with_program: number; workouts_7d: number; exercises: number; without_media: number; expired: number; disabled: number }>(sql()`
    SELECT (SELECT count(*)::int FROM users WHERE role = 'member' AND deleted_at IS NULL) AS members,
           (SELECT count(*)::int FROM users WHERE role = 'member' AND deleted_at IS NULL AND program_id IS NOT NULL) AS with_program,
           (SELECT count(*)::int FROM workout_logs WHERE finished_at > now() - interval '7 days') AS workouts_7d,
           (SELECT count(*)::int FROM exercises) AS exercises,
           (SELECT count(*)::int FROM exercises WHERE media_url IS NULL) AS without_media,
           (SELECT count(*)::int FROM users WHERE role = 'member' AND deleted_at IS NULL AND disabled_at IS NULL
              AND subscription_end < (now() AT TIME ZONE 'Europe/Paris')::date) AS expired,
           (SELECT count(*)::int FROM users WHERE role = 'member' AND deleted_at IS NULL AND disabled_at IS NOT NULL) AS disabled`);
}
