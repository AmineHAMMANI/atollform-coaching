"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Status } from "@/components/ui/Status";
import { Confirm } from "@/components/ui/Confirm";
import type { NutritionPlan } from "@/lib/types";
import { deletePlan, savePlan } from "../../actions";
import { Ico } from "@/components/Ico";

const MACROS: [keyof NutritionPlan, string][] = [["kcal", "Calories"], ["protein", "Protéines (g)"], ["carbs", "Glucides (g)"], ["fat", "Lipides (g)"]];

export function PlanEditor({ plan, member }: { plan: NutritionPlan; member: { id: string; name: string } | null }) {
  const [p, setP] = useState(plan);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<{ error?: string; ok?: string }>();
  const [ask, setAsk] = useState(false);
  const [pending, start] = useTransition();
  const first = useRef(true);
  const update = (fn: (x: NutritionPlan) => void) => { setP((c) => { const n = structuredClone(c); fn(n); return n; }); setDirty(true); };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!dirty) return;
    const t = setTimeout(() => start(async () => {
      const r = await savePlan(p.id, { name: p.name, kcal: p.kcal, protein: p.protein, carbs: p.carbs, fat: p.fat, tips: p.tips, meals: p.meals });
      setState(r.error ? r : { ok: "Enregistré" });
      if (!r.error) setDirty(false);
    }), 1000);
    return () => clearTimeout(t);
  }, [p, dirty]);

  // Énergie calculée à partir des macros, pour vérifier la cohérence avec l'objectif calorique
  const fromMacros = p.protein * 4 + p.carbs * 4 + p.fat * 9;

  return (
    <>
      <div className="row">
        {member ? <Link className="btn g s" href={`/coach/membres/${member.id}`}><Ico name="back" />Fiche de {member.name.split(" ")[0]}</Link> : <Link className="btn g s" href="/coach/nutrition"><Ico name="back" />Plans</Link>}
        <span className="sm muted" aria-live="polite" style={{ marginLeft: "auto" }}>{pending ? "Enregistrement…" : dirty ? "Modifications en attente" : <Status state={state} />}</span>
      </div>
      <div className="card note sm">{member ? <>Plan alimentaire personnel de <b>{member.name}</b>. Les changements ne concernent que ce membre.</> : "Modèle : le modifier ne change pas les plans déjà donnés aux membres."}</div>
      <div className="card grid">
        <label>Nom du plan<input value={p.name} onChange={(e) => update((x) => { x.name = e.target.value; })} /></label>
        <div className="f6">
          {MACROS.map(([k, l]) => (
            <label key={k}>{l}<input type="number" inputMode="numeric" value={Number(p[k])} onChange={(e) => update((x) => { (x as unknown as Record<string, number>)[k] = Number(e.target.value); })} /></label>
          ))}
        </div>
        <span className={`sm ${Math.abs(fromMacros - p.kcal) > p.kcal * 0.1 ? "red" : "muted"}`}>Les macros donnent {fromMacros} kcal (objectif {p.kcal} kcal).</span>
        <label>Conseils<textarea value={p.tips} onChange={(e) => update((x) => { x.tips = e.target.value; })} /></label>
      </div>
      {p.meals.map((m, i) => (
        <div className="card grid" key={i}>
          <div className="f2">
            <label>Repas<input value={m.name} onChange={(e) => update((x) => { x.meals[i].name = e.target.value; })} /></label>
            <label>Heure<input value={m.time} onChange={(e) => update((x) => { x.meals[i].time = e.target.value; })} /></label>
          </div>
          <label>Aliments et quantités (un par ligne)<textarea value={m.foods} onChange={(e) => update((x) => { x.meals[i].foods = e.target.value; })} /></label>
          <div><button className="btn g s" onClick={() => update((x) => { x.meals.splice(i, 1); })}>Retirer ce repas</button></div>
        </div>
      ))}
      <div className="row">
        <button className="btn g" disabled={p.meals.length >= 10} onClick={() => update((x) => { x.meals.push({ name: "Repas", time: "", foods: "" }); })}><Ico name="plus" />Ajouter un repas</button>
        <button className="btn r" style={{ marginLeft: "auto" }} onClick={() => setAsk(true)}>Supprimer le plan</button>
      </div>
      {ask && <Confirm message="Supprimer ce plan alimentaire ?" label="Supprimer" onCancel={() => setAsk(false)} onConfirm={() => deletePlan(p.id)} />}
    </>
  );
}
