import Link from "next/link";
import { listMembers, listPlanTemplates } from "@/lib/data";
import { createPlanTemplate } from "../actions";
import { Ico } from "@/components/Ico";
import { SubmitButton } from "@/components/ui/SubmitButton";

export const metadata = { title: "Nutrition" };

export default async function Plans() {
  const [members, templates] = await Promise.all([listMembers(), listPlanTemplates()]);
  return (
    <>
      <h1 style={{ margin: 0 }}>Plans alimentaires</h1>
      <div className="card">
        <h2>Plans des membres</h2>
        <p className="sm muted" style={{ marginTop: 0 }}>Chaque membre a son propre plan : aliments, quantités et macros sur mesure.</p>
        <div className="list">
          {members.map((m) => (
            <div className="li" key={m.id}>
              <div className={`av${m.nutritionId ? "" : " off"}`}>{m.name[0]}</div>
              <div className="grow"><b>{m.name}</b><div className="sm muted">{m.planName ? `${m.planName} · ${m.planKcal} kcal` : <span className="red">Pas encore de plan</span>}</div></div>
              {m.nutritionId ? <Link className="btn s" href={`/coach/nutrition/${m.nutritionId}`}>Éditer</Link> : <Link className="btn g s" href={`/coach/membres/${m.id}`}>Créer</Link>}
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="row between">
          <h2 style={{ margin: 0 }}>Modèles</h2>
          <form action={createPlanTemplate}><SubmitButton className="btn s" pendingLabel="Un instant…"><Ico name="plus" />Nouveau modèle</SubmitButton></form>
        </div>
        <div className="list">
          {templates.map((p) => (
            <div className="li" key={p.id}>
              <div className="grow"><b>{p.name}</b><div className="sm muted">{p.kcal} kcal · P {p.protein} g · G {p.carbs} g · L {p.fat} g · {p.meals.length} repas</div></div>
              <Link className="btn s" href={`/coach/nutrition/${p.id}`}>Éditer</Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
