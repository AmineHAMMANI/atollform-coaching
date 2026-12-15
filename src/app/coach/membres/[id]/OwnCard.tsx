"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { makeOwnPlan, makeOwnProgram } from "../../actions";
import { Confirm } from "@/components/ui/Confirm";

interface Props {
  kind: "prog" | "plan";
  memberId: string;
  title: string;
  current: { id: string; name: string; info: string } | null;
  templates: { id: string; name: string }[];
}

/** Programme (ou plan alimentaire) propre au membre : créer depuis un modèle, repartir de zéro, modifier. */
export function OwnCard({ kind, memberId, title, current, templates }: Props) {
  const [tpl, setTpl] = useState(templates[0]?.id ?? "");
  const [ask, setAsk] = useState<null | { tpl: string | null }>(null);
  const [pending, start] = useTransition();
  const what = kind === "prog" ? "programme" : "plan";
  const run = (t: string | null) => start(() => (kind === "prog" ? makeOwnProgram(memberId, t) : makeOwnPlan(memberId, t)));
  const go = (t: string | null) => (current ? setAsk({ tpl: t }) : run(t));
  return (
    <div className={`card grid${current ? "" : " dash"}`} style={{ gap: 10, alignContent: "start" }}>
      <span className="sm muted">{title}</span>
      {current ? (
        <>
          <h3 style={{ margin: 0, fontSize: 24 }}>{current.name}</h3>
          <span className="sm muted">{current.info}</span>
          <div className="row">
            <Link className="btn s" href={kind === "prog" ? `/coach/programmes/${current.id}` : `/coach/nutrition/${current.id}`}>
              Modifier le {what}
            </Link>
            <button className="btn g s" disabled={pending} onClick={() => go(null)}>Repartir de zéro</button>
          </div>
        </>
      ) : (
        <p className="muted" style={{ margin: 0 }}>Aucun {what} pour l&apos;instant.</p>
      )}
      {templates.length > 0 && (
        <div className="row">
          <select value={tpl} onChange={(e) => setTpl(e.target.value)} style={{ flex: 1, minWidth: 160 }} aria-label="Modèle">
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button className="btn g s" disabled={pending} onClick={() => go(tpl)}>Partir de ce modèle</button>
        </div>
      )}
      {!current && <button className="btn s" disabled={pending} onClick={() => run(null)}>Créer un {what} vierge</button>}
      {ask && (
        <Confirm
          message={`Remplacer le ${what} actuel de ce membre ? L'historique de ses séances est conservé.`}
          onCancel={() => setAsk(null)}
          onConfirm={() => { setAsk(null); run(ask.tpl); }}
        />
      )}
    </div>
  );
}
