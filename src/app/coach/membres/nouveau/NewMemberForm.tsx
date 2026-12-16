"use client";
import { useActionState } from "react";
import { createMember } from "../../actions";
import { MemberFields } from "../MemberFields";
import { Status } from "@/components/ui/Status";

export function NewMemberForm({ defaultEnd }: { defaultEnd: string }) {
  const [state, action, pending] = useActionState(createMember, undefined);
  return (
    <form action={action} className="card grid">
      <MemberFields defaultEnd={defaultEnd} passwordLabel="Mot de passe provisoire (à donner au membre, 8 caractères min.)" />
      <Status state={state} />
      <div><button className="btn" disabled={pending}>Créer le compte</button></div>
    </form>
  );
}
