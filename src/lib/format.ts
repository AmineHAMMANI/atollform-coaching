const TZ = "Europe/Paris";

/** Date du jour à Paris, au format YYYY-MM-DD. */
export function todayParis(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

export function shortDate(value: string | Date): string {
  const d = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + "T12:00:00") : new Date(value);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: TZ });
}

export const kg = (n: number) => `${n.toLocaleString("fr-FR")} kg`;
export const firstName = (name: string) => name.split(" ")[0];
