"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Media } from "@/components/Media";
import { Status } from "@/components/ui/Status";
import { Confirm } from "@/components/ui/Confirm";
import type { Exercise, Program, ProgramDay, ProgramItem } from "@/lib/types";
import { deleteProgram, saveAsTemplate, saveProgram } from "../../actions";
import { Ico } from "@/components/Ico";
import { SubmitButton } from "@/components/ui/SubmitButton";

interface Props {
  program: Program;
  exercises: Exercise[];
  member: { id: string; name: string; goal: string | null; level: string | null } | null;
}

const FIELDS: [keyof ProgramItem, string, "number" | "text"][] = [
  ["sets", "Séries", "number"],
  ["reps", "Répétitions", "text"],
  ["rest", "Repos (s)", "number"],
  ["kg", "Charge (kg)", "number"],
  ["tempo", "Tempo", "text"],
];

/** Éditeur de programme : séances, exercices, séries / reps / repos / charge / tempo / note. Enregistrement automatique. */
export function ProgramEditor({ program, exercises, member }: Props) {
  const [p, setP] = useState(program);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<{ error?: string; ok?: string }>();
  const [ask, setAsk] = useState<null | { msg: string; run: () => void }>(null);
  const [pending, start] = useTransition();
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const first = useRef(true);

  const update = (fn: (draft: Program) => void) => {
    setP((cur) => {
      const next = structuredClone(cur);
      fn(next);
      return next;
    });
    setDirty(true);
  };
  const day = (di: number, fn: (d: ProgramDay) => void) => update((x) => fn(x.days[di]));

  // Enregistrement automatique 1 s après la dernière modification
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!dirty) return;
    const t = setTimeout(() => start(async () => {
      const r = await saveProgram(p.id, { name: p.name, goal: p.goal, weeks: p.weeks, days: p.days });
      setState(r.error ? r : { ok: "Enregistré" });
      if (!r.error) setDirty(false);
    }), 1000);
    return () => clearTimeout(t);
  }, [p, dirty]);

  return (
    <>
      <div className="row">
        {member ? <Link className="btn g s" href={`/coach/membres/${member.id}`}><Ico name="back" />Fiche de {member.name.split(" ")[0]}</Link> : <Link className="btn g s" href="/coach/programmes"><Ico name="back" />Programmes</Link>}
        <span className="sm muted" aria-live="polite" style={{ marginLeft: "auto" }}>{pending ? "Enregistrement…" : dirty ? "Modifications en attente" : <Status state={state} />}</span>
      </div>
      <div className="card note sm">
        {member ? <>Programme personnel de <b>{member.name}</b>{member.goal ? ` — ${member.goal}` : ""}{member.level ? `, ${member.level}` : ""}. Les changements ne concernent que ce membre.</> : "Modèle : le modifier ne change pas les programmes déjà donnés aux membres."}
      </div>
      <div className="card f2">
        <label>Nom du programme<input value={p.name} onChange={(e) => update((x) => { x.name = e.target.value; })} /></label>
        <label>Objectif<input value={p.goal} onChange={(e) => update((x) => { x.goal = e.target.value; })} /></label>
        <label>Durée (semaines)<input type="number" min={1} max={52} value={p.weeks} onChange={(e) => update((x) => { x.weeks = Number(e.target.value) || 1; })} /></label>
      </div>

      {p.days.map((d, di) => (
        <DayCard key={di} d={d} di={di} exercises={exercises} byId={byId} day={day}
          onDelete={() => setAsk({ msg: `Supprimer « ${d.name} » du programme ?`, run: () => update((x) => { x.days.splice(di, 1); }) })} />
      ))}

      <div className="row">
        <button className="btn g" disabled={p.days.length >= 7} onClick={() => update((x) => { x.days.push({ name: `Séance ${String.fromCharCode(65 + x.days.length)}`, items: [] }); })}><Ico name="plus" />Ajouter une séance</button>
        {member && <form action={saveAsTemplate.bind(null, p.id)}><SubmitButton className="btn g" pendingLabel="Un instant…">Enregistrer comme modèle</SubmitButton></form>}
        <button className="btn r" style={{ marginLeft: "auto" }} onClick={() => setAsk({ msg: "Supprimer ce programme ?", run: () => deleteProgram(p.id) })}>Supprimer le programme</button>
      </div>
      {ask && <Confirm message={ask.msg} label="Supprimer" onCancel={() => setAsk(null)} onConfirm={() => { ask.run(); setAsk(null); }} />}
    </>
  );
}

function DayCard({ d, di, exercises, byId, day, onDelete }: {
  d: ProgramDay; di: number; exercises: Exercise[]; byId: Map<string, Exercise>;
  day: (di: number, fn: (d: ProgramDay) => void) => void; onDelete: () => void;
}) {
  const [pick, setPick] = useState(exercises[0]?.id ?? "");
  return (
    <div className="card">
      <div className="row between">
        <input value={d.name} onChange={(e) => day(di, (x) => { x.name = e.target.value; })} style={{ maxWidth: 260, fontWeight: 800 }} aria-label="Nom de la séance" />
        <button className="btn g s" onClick={onDelete}>Supprimer la séance</button>
      </div>
      <div className="list">
        {d.items.map((it, ii) => {
          const ex = byId.get(it.exerciseId);
          return (
            <div key={ii} style={{ display: "grid", gridTemplateColumns: "64px minmax(0,1fr)", gap: 12, padding: "12px 0" }}>
              <Media ex={ex} square label={false} />
              <div>
                <div className="row between">
                  <b>{ii + 1}. {ex?.name ?? "Exercice supprimé"}</b>
                  <div className="row">
                    <button className="btn g s" aria-label="Monter" disabled={ii === 0} onClick={() => day(di, (x) => { [x.items[ii - 1], x.items[ii]] = [x.items[ii], x.items[ii - 1]]; })}><Ico name="up" /></button>
                    <button className="btn g s" aria-label="Descendre" disabled={ii === d.items.length - 1} onClick={() => day(di, (x) => { [x.items[ii + 1], x.items[ii]] = [x.items[ii], x.items[ii + 1]]; })}><Ico name="down" /></button>
                    <button className="btn g s" aria-label="Retirer" onClick={() => day(di, (x) => { x.items.splice(ii, 1); })}><Ico name="x" /></button>
                  </div>
                </div>
                <div className="f6" style={{ marginTop: 8 }}>
                  {FIELDS.map(([k, l, t]) => (
                    <label key={k}>{l}
                      <input type={t} inputMode={t === "number" ? "decimal" : undefined} value={String(it[k])}
                        onChange={(e) => day(di, (x) => { (x.items[ii] as unknown as Record<string, unknown>)[k] = t === "number" ? Number(e.target.value) : e.target.value; })} />
                    </label>
                  ))}
                </div>
                <label style={{ marginTop: 6 }}>Note pour le membre
                  <input value={it.note} onChange={(e) => day(di, (x) => { x.items[ii].note = e.target.value; })} />
                </label>
              </div>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <select value={pick} onChange={(e) => setPick(e.target.value)} style={{ maxWidth: 320 }} aria-label="Exercice à ajouter">
          {exercises.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.muscle}</option>)}
        </select>
        <button className="btn s" disabled={!pick} onClick={() => day(di, (x) => { x.items.push({ exerciseId: pick, sets: 3, reps: "10", rest: 90, kg: 0, tempo: "2-0-2", note: "" }); })}><Ico name="plus" />Ajouter l&apos;exercice</button>
      </div>
    </div>
  );
}
