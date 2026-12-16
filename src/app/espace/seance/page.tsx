import Link from "next/link";
import { requireMember } from "@/lib/auth/session";
import { estimateMinutes, exerciseMap, myProgram } from "@/lib/member";
import { Workout } from "./Workout";
import { Locked } from "@/components/Locked";

export const metadata = { title: "Séance" };

export default async function SessionPage({ searchParams }: { searchParams: Promise<{ jour?: string }> }) {
  const user = await requireMember();
  const { jour } = await searchParams;
  const [{ program, member, access }, ex] = await Promise.all([myProgram(user.id), exerciseMap()]);
  if (!access.active) return <Locked what="Séance" end={member?.subscriptionEnd ?? null} />;
  if (!program || !program.days.length)
    return <main className="wrap page"><h1>Séance</h1><p className="muted">Ton coach n&apos;a pas encore créé ton programme.</p></main>;
  const index = jour === undefined ? -1 : Number(jour);
  const day = program.days[index];
  if (!day)
    return (
      <main className="wrap page">
        <h1>Choisis ta séance</h1>
        {program.days.map((d, i) => (
          <div className="card row between" key={i}>
            <div><h3 style={{ margin: 0, fontSize: 26 }}>{d.name}</h3><span className="sm muted">{d.items.length} exercices · ~{estimateMinutes(d.items)} min</span></div>
            <Link className="btn" href={`/espace/seance?jour=${i}`}>Commencer</Link>
          </div>
        ))}
      </main>
    );
  const items = day.items.map((it) => ({ ...it, ex: ex.get(it.exerciseId) ?? null }));
  return <Workout key={`${program.id}-${index}`} userId={user.id} programId={program.id} dayIndex={index} dayName={day.name} items={items} />;
}
