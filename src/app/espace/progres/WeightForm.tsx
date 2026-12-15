"use client";
import { useActionState } from "react";
import { addWeight } from "../actions";

export function WeightForm() {
  const [state, action, pending] = useActionState(addWeight, undefined);
  return (
    <form action={action} className="row" style={{ marginTop: 12 }}>
      <input name="kg" inputMode="decimal" placeholder="Poids du jour (kg)" style={{ maxWidth: 220 }} required aria-label="Poids du jour en kg" />
      <button className="btn" disabled={pending}>Ajouter</button>
      {state?.error && <span className="err">{state.error}</span>}
    </form>
  );
}
