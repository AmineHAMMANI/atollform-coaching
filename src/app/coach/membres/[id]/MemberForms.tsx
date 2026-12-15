"use client";
import { useActionState, useState, useTransition } from "react";
import { deleteMember, saveNote, updateMember } from "../../actions";
import { MemberFields } from "../MemberFields";
import { Status } from "@/components/ui/Status";
import { Confirm } from "@/components/ui/Confirm";
import type { Member } from "@/lib/types";

export function NoteForm({ id, note }: { id: string; note: string }) {
  const [value, setValue] = useState(note);
  const [state, setState] = useState<{ ok?: string; error?: string }>();
  const [pending, start] = useTransition();
  return (
    <div className="card grid">
      <label>Message du coach (affiché sur l&apos;accueil du membre)
        <textarea value={value} onChange={(e) => { setValue(e.target.value); setState(undefined); }} maxLength={1000} />
      </label>
      <div className="row">
        <button className="btn" disabled={pending} onClick={() => start(async () => setState(await saveNote(id, value)))}>Enregistrer le message</button>
        <Status state={state} />
      </div>
    </div>
  );
}

export function EditMember({ m }: { m: Member }) {
  const [state, action, pending] = useActionState(updateMember.bind(null, m.id), undefined);
  const [ask, setAsk] = useState(false);
  return (
    <details className="card">
      <summary style={{ cursor: "pointer", fontWeight: 800 }}>Modifier la fiche, réinitialiser le mot de passe</summary>
      <form action={action} className="grid" style={{ marginTop: 14 }}>
        <MemberFields m={m} passwordLabel="Nouveau mot de passe (laisser vide pour ne pas changer)" />
        <Status state={state} />
        <div className="row">
          <button className="btn" disabled={pending}>Enregistrer</button>
          <button type="button" className="btn r" style={{ marginLeft: "auto" }} onClick={() => setAsk(true)}>Supprimer le membre</button>
        </div>
      </form>
      {ask && <Confirm message={`Supprimer le compte de ${m.name} ? Il ne pourra plus se connecter.`} onCancel={() => setAsk(false)} onConfirm={() => deleteMember(m.id)} label="Supprimer" />}
    </details>
  );
}
