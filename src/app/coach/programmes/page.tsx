import Link from "next/link";
import { listMembers, listTemplates } from "@/lib/data";
import { createTemplate, duplicateProgram } from "../actions";
import { Ico } from "@/components/Ico";
import { SubmitButton } from "@/components/ui/SubmitButton";

export const metadata = { title: "Programmes" };

export default async function Programs() {
  const [members, templates] = await Promise.all([listMembers(), listTemplates()]);
  return (
    <>
      <h1 style={{ margin: 0 }}>Programmes</h1>
      <div className="card">
        <h2>Programmes des membres</h2>
        <p className="sm muted" style={{ marginTop: 0 }}>Chaque membre a son propre programme : le modifier ne touche que lui.</p>
        <div className="list">
          {members.map((m) => (
            <div className="li" key={m.id}>
              <div className={`av${m.programId ? "" : " off"}`}>{m.name[0]}</div>
              <div className="grow">
                <b>{m.name}</b>
                <div className="sm muted">{m.programName ? `${m.programName} · ${m.programDays} séances` : <span className="red">Pas encore de programme</span>}</div>
              </div>
              {m.programId ? (
                <Link className="btn s" href={`/coach/programmes/${m.programId}`}>Éditer</Link>
              ) : (
                <Link className="btn g s" href={`/coach/membres/${m.id}`}>Créer</Link>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="row between">
          <h2 style={{ margin: 0 }}>Modèles</h2>
          <form action={createTemplate}><SubmitButton className="btn s" pendingLabel="Un instant…"><Ico name="plus" />Nouveau modèle</SubmitButton></form>
        </div>
        <p className="sm muted">Des bases réutilisables : chaque membre en reçoit sa propre copie, que vous adaptez ensuite.</p>
        <div className="list">
          {templates.map((p) => (
            <div className="li" key={p.id}>
              <div className="grow"><b>{p.name}</b><div className="sm muted">{p.goal} · {p.weeks} semaines · {p.days.length} séances</div></div>
              <form action={duplicateProgram.bind(null, p.id)}><SubmitButton className="btn g s" pendingLabel="Un instant…">Dupliquer</SubmitButton></form>
              <Link className="btn s" href={`/coach/programmes/${p.id}`}>Éditer</Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
