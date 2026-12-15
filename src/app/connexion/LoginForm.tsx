"use client";
import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="grid">
      <label>E-mail<input name="email" type="email" autoComplete="email" required aria-invalid={state?.error ? true : undefined} /></label>
      <label>Mot de passe<input name="password" type="password" autoComplete="current-password" required /></label>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending} aria-busy={pending}>{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
