import { requireMember } from "@/lib/auth/session";
import { memberLogs, memberWeights, personalBests } from "@/lib/data";
import { kg, shortDate } from "@/lib/format";
import { WeightBars } from "@/components/WeightBars";
import { WeightForm } from "./WeightForm";

export const metadata = { title: "Progrès" };

export default async function Progress() {
  const user = await requireMember();
  const [weights, bests, logs] = await Promise.all([memberWeights(user.id), personalBests(user.id), memberLogs(user.id)]);
  return (
    <main className="wrap page" style={{ maxWidth: 760 }}>
      <h1>Mes progrès</h1>
      <div className="card"><h3>Poids</h3><WeightBars weights={weights} /><WeightForm /></div>
      <div className="card">
        <h3>Records de charge</h3>
        <div className="list">
          {bests.length === 0 && <p className="muted">Termine une séance pour voir tes records.</p>}
          {bests.map((b) => <div className="li" key={b.name}><span className="grow">{b.name}</span><b style={{ color: "var(--y)" }}>{kg(b.kg)}</b></div>)}
        </div>
      </div>
      <div className="card">
        <h3>Historique</h3>
        <div className="list">
          {logs.length === 0 && <p className="muted">Aucune séance.</p>}
          {logs.map((l) => (
            <div className="li" key={l.id}><span className="grow"><b>{l.dayName}</b> <span className="sm muted">{shortDate(l.finishedAt)} · {l.durationMin} min</span></span><span className="tag">{kg(l.volumeKg)}</span></div>
          ))}
        </div>
      </div>
    </main>
  );
}
