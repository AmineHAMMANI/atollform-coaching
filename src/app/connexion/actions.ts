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
  const user = await first<{ id: string; role: Role; password_hash: string }>(
    sql()`SELECT id, role, password_hash FROM users WHERE email = ${email} AND deleted_at IS NULL`
  );
  // Même temps de calcul que l'e-mail existe ou non
  const ok = await verifyPassword(password, user?.password_hash ?? (await dummyPasswordHash()));
  if (!user || !ok) return { error: "E-mail ou mot de passe incorrect." };
  await openSession(user);
  redirect(user.role === "coach" ? "/coach" : "/espace");
}

export async function logout() {
  await closeSession();
  redirect("/connexion");
}
