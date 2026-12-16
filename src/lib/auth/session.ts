import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql, first } from "@/lib/db";
import { jwtSecret, signToken, verifyToken, type Role } from "./jwt";

export const SESSION_COOKIE = "atoll_session";
export const SESSION_TTL = 60 * 60 * 24 * 30; // 30 jours : le membre reste connecté sur son téléphone

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const claims = await verifyToken(token, jwtSecret(), "web");
  if (!claims) return null;
  // Le rôle est relu en base à chaque requête : un compte supprimé, désactivé ou rétrogradé perd l'accès tout de suite.
  return first<SessionUser>(
    sql()`SELECT id, email, name, role FROM users WHERE id = ${claims.sub} AND deleted_at IS NULL AND disabled_at IS NULL`
  );
}

export async function requireCoach(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user || user.role !== "coach") redirect("/connexion");
  return user;
}

export async function requireMember(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  if (user.role === "coach") redirect("/coach");
  return user;
}

export async function openSession(user: { id: string; role: Role }) {
  const token = await signToken({ sub: user.id, role: user.role, aud: "web" }, jwtSecret(), SESSION_TTL);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

export async function closeSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
