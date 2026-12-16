import { todayParis } from "@/lib/format";
import type { Member } from "@/lib/types";

export interface Access {
  /** abonnement en cours (ou sans date de fin) */
  active: boolean;
  /** jours restants, null si pas de date de fin ; négatif si expiré */
  daysLeft: number | null;
  disabled: boolean;
}

const DAY = 864e5;

/** État d'accès d'un membre : la séance et l'alimentation ne sont ouvertes qu'avec un abonnement en cours. */
export function memberAccess(m: Pick<Member, "subscriptionEnd" | "disabled">): Access {
  if (!m.subscriptionEnd) return { active: !m.disabled, daysLeft: null, disabled: m.disabled };
  const today = todayParis();
  const daysLeft = Math.round((Date.parse(m.subscriptionEnd + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / DAY);
  // L'abonnement couvre toute la journée de fin
  return { active: !m.disabled && daysLeft >= 0, daysLeft, disabled: m.disabled };
}

/** Ajoute des mois à une date YYYY-MM-DD (fin de mois gérée : 31 janv. + 1 mois = 28/29 févr.). */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}
