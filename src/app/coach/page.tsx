import Link from "next/link";
import { coachStats, listMembers } from "@/lib/data";
import { shortDate } from "@/lib/format";
import { memberAccess } from "@/lib/access";
import { Ico } from "@/components/Ico";

export const metadata = { title: "Coach" };

export default async function CoachHome() {
  const [stats, members] = await Promise.all([coachStats(), listMembers()]);
  return (
    <>
      <div className="row between">
        <h1 style={{ margin: 0 }}>Tableau de bord</h1>
        <Link className="btn" href="/coach/membres/nouveau"><Ico name="plus" />Nouveau membre</Link>
      </div>
      <div className="stats">
        {[
          [stats?.members ?? 0, "membres"],
          [stats?.expired ?? 0, (stats?.expired ?? 0) > 1 ? "abonnements expirés" : "abonnement expiré"],
          [stats?.workouts_7d ?? 0, "séances sur 7 jours"],
          [stats?.without_media ?? 0, "exercices à filmer"],
        ].map(([n, l]) => (
          <div className="card stat" key={l}><b>{n}</b><span className="sm muted">{l}</span></div>
        ))}
      </div>
      <div className="card">
        <h2>Membres</h2>
        <div className="list">
          {members.length === 0 && <p className="muted">Aucun membre. Créez le premier compte avec « Nouveau membre ».</p>}
          {members.map((m) => { const a = memberAccess(m); return (
            <div className="li" key={m.id}>
              <div className={`av${m.programName ? "" : " off"}`}>{m.name[0]}</div>
              <div className="grow">
                <b>{m.name}</b>{" "}
                {a.disabled ? <span className="tag" style={{ color: "var(--r-text)" }}>Désactivé</span>
                  : !a.active ? <span className="tag" style={{ color: "var(--r-text)" }}>Abonnement expiré</span>
                  : a.daysLeft !== null && a.daysLeft <= 7 ? <span className="tag y">Fin dans {a.daysLeft} j</span> : null}
                <div className="sm muted">
                  {m.programName ? `${m.programDays} séances` : <span className="red">Pas de programme</span>}
                  {" · "}
                  {m.planName ? `${m.planKcal} kcal` : <span className="red">Pas de plan alimentaire</span>}
                  {" · "}
                  {m.lastWorkout ? `dernière séance ${shortDate(m.lastWorkout)}` : "aucune séance"}
                </div>
              </div>
              <Link className="btn g s" href={`/coach/membres/${m.id}`}>Ouvrir</Link>
            </div>
          ); })}
        </div>
      </div>
    </>
  );
}
