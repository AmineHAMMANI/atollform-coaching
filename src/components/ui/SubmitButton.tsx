"use client";
import { useFormStatus } from "react-dom";

/** Bouton de formulaire (server action) qui se désactive et affiche un état d'attente pendant l'envoi. */
export function SubmitButton({ children, pendingLabel, className = "btn" }: { children: React.ReactNode; pendingLabel?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending} aria-busy={pending}>
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
