"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql, first } from "@/lib/db";
import { requireCoach } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { firstName } from "@/lib/format";
import { MUSCLES } from "@/lib/types";
import { addMonths } from "@/lib/access";
import { todayParis } from "@/lib/format";

// Toutes les écritures de l'espace coach. Chaque action revérifie que l'appelant est coach.

const uuid = z.string().uuid();
const dayRe = /^\d{4}-\d{2}-\d{2}$/;
type Result = { error?: string; ok?: string };

// ─── Membres ───

const memberSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(80),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide."),
  phone: z.string().trim().max(30).optional().default(""),
  goal: z.string().trim().max(60).optional().default(""),
  level: z.string().trim().max(40).optional().default(""),
});

export async function createMember(_: Result | undefined, form: FormData): Promise<Result> {
  await requireCoach();
  const parsed = memberSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "Mot de passe provisoire : 8 caractères minimum." };
  const m = parsed.data;
  const endRaw = String(form.get("subscriptionEnd") ?? "").trim();
  if (endRaw && !dayRe.test(endRaw)) return { error: "Date de fin d'abonnement invalide." };
  const exists = await first(sql()`SELECT 1 FROM users WHERE email = ${m.email}`);
  if (exists) return { error: "Un compte existe déjà avec cet e-mail." };
  const row = await first<{ id: string }>(sql()`
    INSERT INTO users (email, password_hash, name, phone, goal, level, subscription_end)
    VALUES (${m.email}, ${await hashPassword(password)}, ${m.name}, ${m.phone || null}, ${m.goal}, ${m.level}, ${endRaw || null})
    RETURNING id`);
  revalidatePath("/coach");
  redirect(`/coach/membres/${row!.id}`);
}

export async function updateMember(id: string, _: Result | undefined, form: FormData): Promise<Result> {
  await requireCoach();
  const parsed = memberSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success || !uuid.safeParse(id).success) return { error: parsed.error?.issues[0].message ?? "Membre invalide." };
  const m = parsed.data;
  const clash = await first(sql()`SELECT 1 FROM users WHERE email = ${m.email} AND id <> ${id}`);
  if (clash) return { error: "Cet e-mail est déjà utilisé par un autre compte." };
  await sql()`UPDATE users SET name = ${m.name}, email = ${m.email}, phone = ${m.phone || null}, goal = ${m.goal}, level = ${m.level} WHERE id = ${id} AND role = 'member'`;
  const password = String(form.get("password") ?? "");
  if (password) {
    if (password.length < 8) return { error: "Nouveau mot de passe : 8 caractères minimum." };
    await sql()`UPDATE users SET password_hash = ${await hashPassword(password)} WHERE id = ${id} AND role = 'member'`;
  }
  revalidatePath(`/coach/membres/${id}`);
  return { ok: password ? "Fiche et mot de passe enregistrés." : "Fiche enregistrée." };
}

export async function deleteMember(id: string) {
  await requireCoach();
  await sql()`UPDATE users SET deleted_at = now(), email = email || '#supprime-' || id WHERE id = ${id} AND role = 'member'`;
  revalidatePath("/coach");
  redirect("/coach");
}

export async function saveNote(id: string, note: string): Promise<Result> {
  await requireCoach();
  await sql()`UPDATE users SET coach_note = ${note.slice(0, 1000)} WHERE id = ${id} AND role = 'member'`;
  revalidatePath(`/coach/membres/${id}`);
  return { ok: "Message enregistré." };
}

// ─── Abonnement et accès ───


/** Fixe la date de fin d'abonnement (null = sans date de fin). Le membre garde l'accès jusqu'à la fin de ce jour. */
export async function setSubscriptionEnd(id: string, end: string | null): Promise<Result> {
  await requireCoach();
  if (end !== null && (!dayRe.test(end) || Number.isNaN(Date.parse(end)))) return { error: "Date invalide." };
  await sql()`UPDATE users SET subscription_end = ${end} WHERE id = ${id} AND role = 'member'`;
  revalidatePath(`/coach/membres/${id}`);
  revalidatePath("/coach");
  return { ok: end ? "Date de fin enregistrée." : "Abonnement sans date de fin." };
}

/** Prolonge de N mois à partir de la date de fin si elle est à venir, sinon à partir d'aujourd'hui. */
export async function extendSubscription(id: string, months: number): Promise<Result> {
  await requireCoach();
  if (![1, 3, 6, 12].includes(months)) return { error: "Durée invalide." };
  const row = await first<{ end: string | null }>(sql()`SELECT to_char(subscription_end, 'YYYY-MM-DD') AS end FROM users WHERE id = ${id} AND role = 'member'`);
  if (!row) return { error: "Membre introuvable." };
  const today = todayParis();
  const from = row.end && row.end >= today ? row.end : today;
  return setSubscriptionEnd(id, addMonths(from, months));
}

/** Désactive (connexion refusée, session coupée) ou réactive le compte d'un membre. */
export async function setAccountDisabled(id: string, disabled: boolean): Promise<Result> {
  await requireCoach();
  await sql()`UPDATE users SET disabled_at = ${disabled ? new Date().toISOString() : null} WHERE id = ${id} AND role = 'member'`;
  revalidatePath(`/coach/membres/${id}`);
  revalidatePath("/coach");
  return { ok: disabled ? "Compte désactivé : le membre ne peut plus se connecter." : "Compte réactivé." };
}

/**
 * Donne au membre son propre programme : copie d'un modèle, ou programme vierge.
 * L'ancien programme personnel est supprimé, ou archivé s'il a déjà des séances (pour garder l'historique).
 */
export async function makeOwnProgram(memberId: string, templateId: string | null) {
  await requireCoach();
  const member = await first<{ name: string; goal: string | null; program_id: string | null }>(
    sql()`SELECT name, goal, program_id FROM users WHERE id = ${memberId} AND role = 'member' AND deleted_at IS NULL`
  );
  if (!member) return;
  const tpl = templateId
    ? await first<{ name: string; goal: string; weeks: number; days: unknown }>(sql()`SELECT name, goal, weeks, days FROM programs WHERE id = ${templateId}`)
    : null;
  const name = `${tpl?.name ?? "Programme"} — ${firstName(member.name)}`;
  const days = JSON.stringify(tpl?.days ?? [{ name: "Séance A", items: [] }]);
  const created = await first<{ id: string }>(sql()`
    INSERT INTO programs (name, goal, weeks, days, member_id)
    VALUES (${name}, ${tpl?.goal ?? member.goal ?? ""}, ${tpl?.weeks ?? 6}, ${days}::jsonb, ${memberId}) RETURNING id`);
  await sql()`UPDATE users SET program_id = ${created!.id} WHERE id = ${memberId}`;
  if (member.program_id) await retireProgram(member.program_id, memberId);
  redirect(`/coach/programmes/${created!.id}`);
}

async function retireProgram(programId: string, memberId: string) {
  await sql()`
    WITH used AS (SELECT 1 FROM workout_logs WHERE program_id = ${programId} LIMIT 1)
    UPDATE programs SET archived = true WHERE id = ${programId} AND member_id = ${memberId} AND EXISTS (SELECT 1 FROM used)`;
  await sql()`DELETE FROM programs WHERE id = ${programId} AND member_id = ${memberId} AND NOT archived`;
}

export async function makeOwnPlan(memberId: string, templateId: string | null) {
  await requireCoach();
  const member = await first<{ name: string; nutrition_id: string | null }>(
    sql()`SELECT name, nutrition_id FROM users WHERE id = ${memberId} AND role = 'member' AND deleted_at IS NULL`
  );
  if (!member) return;
  const tpl = templateId
    ? await first<{ name: string; kcal: number; protein: number; carbs: number; fat: number; meals: unknown; tips: string }>(
        sql()`SELECT * FROM nutrition_plans WHERE id = ${templateId}`
      )
    : null;
  const meals = JSON.stringify(
    tpl?.meals ?? [
      { name: "Petit-déjeuner", time: "7:30", foods: "" },
      { name: "Déjeuner", time: "12:30", foods: "" },
      { name: "Dîner", time: "19:30", foods: "" },
    ]
  );
  const created = await first<{ id: string }>(sql()`
    INSERT INTO nutrition_plans (name, member_id, kcal, protein, carbs, fat, meals, tips)
    VALUES (${`${tpl?.name ?? "Plan alimentaire"} — ${firstName(member.name)}`}, ${memberId}, ${tpl?.kcal ?? 2000}, ${tpl?.protein ?? 120},
            ${tpl?.carbs ?? 220}, ${tpl?.fat ?? 65}, ${meals}::jsonb, ${tpl?.tips ?? ""})
    RETURNING id`);
  await sql()`UPDATE users SET nutrition_id = ${created!.id} WHERE id = ${memberId}`;
  if (member.nutrition_id) await sql()`DELETE FROM nutrition_plans WHERE id = ${member.nutrition_id} AND member_id = ${memberId}`;
  redirect(`/coach/nutrition/${created!.id}`);
}

// ─── Exercices ───

const exerciseSchema = z.object({
  id: z.string().uuid().nullable(),
  name: z.string().trim().min(2, "Nom de l'exercice trop court.").max(80),
  muscle: z.string().refine((m) => (MUSCLES as readonly string[]).includes(m), "Groupe musculaire invalide."),
  equipment: z.string().trim().max(80),
  cues: z.string().trim().max(1000),
  // Photo envoyée sur Vercel Blob (https) ou photo de démo livrée avec le site (/demo/...)
  mediaUrl: z.string().max(1000).refine((v) => /^https:\/\//.test(v) || /^\/demo\/[\w.-]+$/.test(v), "Média invalide.").nullable(),
  mediaType: z.enum(["image", "video"]).nullable(),
});

export async function saveExercise(input: z.input<typeof exerciseSchema>): Promise<Result> {
  await requireCoach();
  const parsed = exerciseSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const e = parsed.data;
  if (e.id) {
    await sql()`UPDATE exercises SET name = ${e.name}, muscle = ${e.muscle}, equipment = ${e.equipment}, cues = ${e.cues},
                media_url = ${e.mediaUrl}, media_type = ${e.mediaType} WHERE id = ${e.id}`;
  } else {
    await sql()`INSERT INTO exercises (name, muscle, equipment, cues, media_url, media_type)
                VALUES (${e.name}, ${e.muscle}, ${e.equipment}, ${e.cues}, ${e.mediaUrl}, ${e.mediaType})`;
  }
  revalidatePath("/coach/exercices");
  return { ok: "Exercice enregistré." };
}

export async function deleteExercise(id: string): Promise<Result> {
  await requireCoach();
  // Retire l'exercice de tous les programmes, puis le supprime
  await sql()`
    UPDATE programs SET updated_at = now(), days = (
      SELECT COALESCE(jsonb_agg(jsonb_set(d, '{items}', COALESCE(
        (SELECT jsonb_agg(i) FROM jsonb_array_elements(d->'items') i WHERE i->>'exerciseId' <> ${id}), '[]'::jsonb))), '[]'::jsonb)
      FROM jsonb_array_elements(days) d)
    WHERE days::text LIKE ${"%" + id + "%"}`;
  await sql()`DELETE FROM exercises WHERE id = ${id}`;
  revalidatePath("/coach/exercices");
  return { ok: "Exercice supprimé." };
}

// ─── Programmes ───

const itemSchema = z.object({
  exerciseId: z.string().uuid(),
  sets: z.coerce.number().int().min(1).max(20),
  reps: z.string().trim().max(20),
  rest: z.coerce.number().int().min(0).max(900),
  kg: z.coerce.number().min(0).max(1000),
  tempo: z.string().trim().max(20),
  note: z.string().trim().max(300),
});
const programSchema = z.object({
  name: z.string().trim().min(1, "Donnez un nom au programme.").max(100),
  goal: z.string().trim().max(80),
  weeks: z.coerce.number().int().min(1).max(52),
  days: z.array(z.object({ name: z.string().trim().min(1, "Chaque séance doit avoir un nom.").max(40), items: z.array(itemSchema).max(30) })).max(7),
});

export async function saveProgram(id: string, input: z.input<typeof programSchema>): Promise<Result> {
  await requireCoach();
  const parsed = programSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;
  await sql()`UPDATE programs SET name = ${p.name}, goal = ${p.goal}, weeks = ${p.weeks}, days = ${JSON.stringify(p.days)}::jsonb, updated_at = now()
              WHERE id = ${id}`;
  revalidatePath("/coach/programmes");
  return { ok: "Programme enregistré." };
}

export async function createTemplate() {
  await requireCoach();
  const r = await first<{ id: string }>(sql()`
    INSERT INTO programs (name, days) VALUES ('Nouveau modèle', ${JSON.stringify([{ name: "Séance A", items: [] }])}::jsonb) RETURNING id`);
  redirect(`/coach/programmes/${r!.id}`);
}

export async function duplicateProgram(id: string) {
  await requireCoach();
  const r = await first<{ id: string }>(sql()`
    INSERT INTO programs (name, goal, weeks, days) SELECT name || ' (copie)', goal, weeks, days FROM programs WHERE id = ${id} RETURNING id`);
  if (r) redirect(`/coach/programmes/${r.id}`);
}

/** Enregistre un programme de membre comme nouveau modèle réutilisable. */
export async function saveAsTemplate(id: string) {
  await requireCoach();
  const r = await first<{ id: string }>(sql()`
    INSERT INTO programs (name, goal, weeks, days) SELECT regexp_replace(name, ' — .*$', '') || ' (modèle)', goal, weeks, days
    FROM programs WHERE id = ${id} RETURNING id`);
  if (r) redirect(`/coach/programmes/${r.id}`);
}

export async function deleteProgram(id: string) {
  await requireCoach();
  const p = await first<{ member_id: string | null }>(sql()`SELECT member_id FROM programs WHERE id = ${id}`);
  if (p?.member_id) await retireProgram(id, p.member_id);
  else await sql()`DELETE FROM programs WHERE id = ${id}`;
  await sql()`UPDATE users SET program_id = NULL WHERE program_id = ${id}`;
  revalidatePath("/coach/programmes");
  redirect(p?.member_id ? `/coach/membres/${p.member_id}` : "/coach/programmes");
}

// ─── Nutrition ───

const planSchema = z.object({
  name: z.string().trim().min(1, "Donnez un nom au plan.").max(100),
  kcal: z.coerce.number().int().min(800).max(6000),
  protein: z.coerce.number().int().min(0).max(500),
  carbs: z.coerce.number().int().min(0).max(1000),
  fat: z.coerce.number().int().min(0).max(400),
  tips: z.string().trim().max(1500),
  meals: z.array(z.object({ name: z.string().trim().min(1, "Chaque repas doit avoir un nom.").max(40), time: z.string().trim().max(10), foods: z.string().max(1500) })).max(10),
});

export async function savePlan(id: string, input: z.input<typeof planSchema>): Promise<Result> {
  await requireCoach();
  const parsed = planSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;
  await sql()`UPDATE nutrition_plans SET name = ${p.name}, kcal = ${p.kcal}, protein = ${p.protein}, carbs = ${p.carbs}, fat = ${p.fat},
              tips = ${p.tips}, meals = ${JSON.stringify(p.meals)}::jsonb, updated_at = now() WHERE id = ${id}`;
  revalidatePath("/coach/nutrition");
  return { ok: "Plan enregistré." };
}

export async function createPlanTemplate() {
  await requireCoach();
  const r = await first<{ id: string }>(sql()`
    INSERT INTO nutrition_plans (name, meals) VALUES ('Nouveau modèle', ${JSON.stringify([{ name: "Petit-déjeuner", time: "7:30", foods: "" }])}::jsonb) RETURNING id`);
  redirect(`/coach/nutrition/${r!.id}`);
}

export async function deletePlan(id: string) {
  await requireCoach();
  const p = await first<{ member_id: string | null }>(sql()`DELETE FROM nutrition_plans WHERE id = ${id} RETURNING member_id`);
  revalidatePath("/coach/nutrition");
  redirect(p?.member_id ? `/coach/membres/${p.member_id}` : "/coach/nutrition");
}
