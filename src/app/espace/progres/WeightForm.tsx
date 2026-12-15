"use client";
import { useActionState } from "react";
import { addWeight } from "../actions";

export function WeightForm() {
  const [state, action, pending] = useActionState(addWeight, undefined);
  return (
    <form action={action} className="row" style={{ marginTop: 12, alignItems: "end" }}>
      <label style={{ maxWidth: 220, flex: 1 }}>
        Poids du jour (kg)
        <input name="kg" inputMode="decimal" required aria-invalid={state?.error ? true : undefined} aria-describedby={state?.error ? "kg-err" : undefined} />
      </label>
      <button className="btn" disabled={pending} aria-busy={pending}>{pending ? "Ajout…" : "Ajouter"}</button>
      {state?.error && <span id="kg-err" className="err" role="alert" style={{ width: "100%" }}>{state.error}</span>}
    </form>
  );
}
