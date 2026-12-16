"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql, first } from "@/lib/db";
import { verifyPassword, dummyPasswordHash } from "@/lib/auth/password";
import { openSession, closeSession } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/jwt";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide."),
  password: z.string().min(1, "Mot de passe requis."),
});

export async function login(_: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  const parsed = schema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, password } = parsed.data;
  // Anti force brute : 8 échecs en 15 minutes bloquent l'adresse pendant 15 minutes
  const recent = await first<{ fails: number }>(
    sql()`SELECT count(*)::int AS fails FROM login_attempts WHERE email = ${email} AND NOT ok AND at > now() - interval '15 minutes'`
  );
  if ((recent?.fails ?? 0) >= 8) return { error: "Trop de tentatives. Réessayez dans 15 minutes ou demandez au coach de réinitialiser votre mot de passe." };
  const user = await first<{ id: string; role: Role; password_hash: string; disabled_at: string | null }>(
    sql()`SELECT id, role, password_hash, disabled_at FROM users WHERE email = ${email} AND deleted_at IS NULL`
  );
  // Même temps de calcul que l'e-mail existe ou non
  const ok = await verifyPassword(password, user?.password_hash ?? (await dummyPasswordHash()));
  await sql()`INSERT INTO login_attempts (email, ok) VALUES (${email}, ${!!user && ok})`;
  await sql()`DELETE FROM login_attempts WHERE at < now() - interval '1 day'`;
  if (!user || !ok) return { error: "E-mail ou mot de passe incorrect." };
  if (user.disabled_at) return { error: "Votre compte est désactivé. Contactez la salle pour le réactiver." };
  await openSession(user);
  redirect(user.role === "coach" ? "/coach" : "/espace");
}

export async function logout() {
  await closeSession();
  redirect("/connexion");
}
