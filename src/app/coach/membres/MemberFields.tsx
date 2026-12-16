import { GOALS, LEVELS, type Member } from "@/lib/types";

export function MemberFields({ m, passwordLabel, defaultEnd }: { m?: Member; passwordLabel: string; defaultEnd?: string }) {
  return (
    <>
      <label>Nom complet<input name="name" required defaultValue={m?.name} /></label>
      <div className="f2">
        <label>E-mail (identifiant)<input name="email" type="email" required defaultValue={m?.email} /></label>
        <label>Téléphone<input name="phone" type="tel" defaultValue={m?.phone ?? ""} /></label>
        <label>Objectif<select name="goal" defaultValue={m?.goal ?? GOALS[2]}>{GOALS.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>Niveau<select name="level" defaultValue={m?.level ?? LEVELS[0]}>{LEVELS.map((g) => <option key={g}>{g}</option>)}</select></label>
      </div>
      {!m && (
        <label>Fin d&apos;abonnement (laisser vide si sans date de fin)
          <input name="subscriptionEnd" type="date" defaultValue={defaultEnd} />
        </label>
      )}
      <label>{passwordLabel}<input name="password" type="text" autoComplete="new-password" minLength={m ? undefined : 8} required={!m} /></label>
    </>
  );
}
