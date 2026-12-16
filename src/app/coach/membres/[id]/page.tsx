import Link from "next/link";
import { notFound } from "next/navigation";
import { getMember, getPlan, getProgram, listPlanTemplates, listTemplates, memberLogs, memberWeights } from "@/lib/data";
import { firstName, kg, shortDate } from "@/lib/format";
import { WeightBars } from "@/components/WeightBars";
import { OwnCard } from "./OwnCard";
import { AccessCard } from "./AccessCard";
import { memberAccess } from "@/lib/access";
import { NoteForm, EditMember } from "./MemberForms";
import { Ico } from "@/components/Ico";

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const m = await getMember(id);
  if (!m) notFound();
  const [program, plan, templates, planTemplates, logs, weights] = await Promise.all([
    m.programId ? getProgram(m.programId) : null,
    m.nutritionId ? getPlan(m.nutritionId) : null,
    listTemplates(),
    listPlanTemplates(),
    memberLogs(id),
    memberWeights(id),
  ]);
  const first = firstName(m.name);
  return (
    <>
      <div><Link className="btn g s" href="/coach"><Ico name="back" />Membres</Link></div>
      <div className="row">
        <div className="av" style={{ width: 60, height: 60, fontSize: 24 }}>{m.name[0]}</div>
        <div><h1 style={{ margin: 0 }}>{m.name}</h1><span className="muted">{[m.goal, m.level, m.email].filter(Boolean).join(" · ")}</span></div>
      </div>

      <AccessCard id={id} name={m.name} end={m.subscriptionEnd} access={memberAccess(m)} endLabel={m.subscriptionEnd ? shortDate(m.subscriptionEnd) : null} />

      <div className="cols">
        <OwnCard
          kind="prog"
          memberId={id}
          title={`Programme d'entraînement de ${first}`}
          current={program && { id: program.id, name: program.name, info: `${program.days.length} séances · ${program.days.reduce((a, d) => a + d.items.length, 0)} exercices · ${program.weeks} semaines` }}
          templates={templates.map((t) => ({ id: t.id, name: t.name }))}
        />
        <OwnCard
          kind="plan"
          memberId={id}
          title={`Plan alimentaire de ${first}`}
          current={plan && { id: plan.id, name: plan.name, info: `${plan.kcal} kcal · P ${plan.protein} g · G ${plan.carbs} g · L ${plan.fat} g · ${plan.meals.length} repas` }}
          templates={planTemplates.map((t) => ({ id: t.id, name: t.name }))}
        />
      </div>

      <NoteForm id={id} note={m.coachNote} />

      <div className="cols">
        <div className="card"><h2>Poids</h2><WeightBars weights={weights} /></div>
        <div className="card">
          <h2>Séances réalisées ({logs.length})</h2>
          <div className="list">
            {logs.length === 0 && <p className="muted">Aucune séance pour l&apos;instant.</p>}
            {logs.map((l) => (
              <div className="li" key={l.id}>
                <div className="grow"><b>{l.dayName}</b> <span className="sm muted">· {shortDate(l.finishedAt)} · {l.durationMin} min</span></div>
                <span className="tag">{kg(l.volumeKg)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <EditMember m={m} />
    </>
  );
}
