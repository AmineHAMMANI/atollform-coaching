import Link from "next/link";
import { requireMember } from "@/lib/auth/session";
import { memberLogs, memberWeights } from "@/lib/data";
import { estimateMinutes, exerciseMap, myProgram } from "@/lib/member";
import { firstName } from "@/lib/format";

export const metadata = { title: "Accueil" };

export default async function MemberHome() {
  const user = await requireMember();
  const [{ member, program, next }, ex, logs, weights] = await Promise.all([myProgram(user.id), exerciseMap(), memberLogs(user.id, 200), memberWeights(user.id)]);
  const month = logs.filter((l) => Date.now() - new Date(l.finishedAt).getTime() < 30 * 864e5).length;
  const day = program?.days[next];
  return (
    <main className="wrap page">
      <h1>Salut {firstName(user.name)} !</h1>
      {member?.coachNote && (
        <div className="card note"><span className="sm muted">Message de ton coach</span><p style={{ margin: "4px 0 0", fontSize: 18 }}>{member.coachNote}</p></div>
      )}
      {program && day ? (
        <>
          <div className="card y grid">
            <span className="sm" style={{ fontWeight: 700 }}>Prochaine séance · {program.name}</span>
            <h2 style={{ fontSize: 40, margin: 0 }}>{day.name}</h2>
            <span>{day.items.length} exercices · environ {estimateMinutes(day.items)} min</span>
            <div><Link className="btn dk" href={`/espace/seance?jour=${next}`}>Commencer ma séance</Link></div>
          </div>
          <div className="card">
            <h3>Mon programme</h3>
            <div className="list">
              {program.days.map((d, i) => (
                <div className="li" key={i}>
                  <div className="grow"><b>{d.name}</b><div className="sm muted">{d.items.map((it) => ex.get(it.exerciseId)?.name).filter(Boolean).join(" · ")}</div></div>
                  <Link className="btn g s" href={`/espace/seance?jour=${i}`}>Lancer</Link>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="card"><h3>Ton programme arrive</h3><p className="muted">Ton coach prépare ton programme personnalisé. Il apparaîtra ici.</p></div>
      )}
      <div className="stats">
        {[[month, "séances sur 30 jours"], [logs.length, "séances au total"], [weights.length ? `${weights[weights.length - 1].kg.toLocaleString("fr-FR")} kg` : "—", "dernier poids"]].map(([n, l]) => (
          <div className="card stat" key={String(l)}><b>{n}</b><span className="sm muted">{l}</span></div>
        ))}
      </div>
    </main>
  );
}
