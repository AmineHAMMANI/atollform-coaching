import { shortDate } from "@/lib/format";

export function WeightBars({ weights }: { weights: { day: string; kg: number }[] }) {
  if (!weights.length) return <p className="muted">Pas encore de pesée.</p>;
  const min = Math.min(...weights.map((w) => w.kg)) - 2;
  const max = Math.max(...weights.map((w) => w.kg)) + 0.5;
  return (
    <>
      <div className="bars">
        {weights.map((w) => (
          <div key={w.day} style={{ height: `${Math.max(6, ((w.kg - min) / (max - min)) * 100)}%` }} title={`${shortDate(w.day)} : ${w.kg} kg`}>
            <span>{w.kg.toLocaleString("fr-FR")}</span>
          </div>
        ))}
      </div>
      <div className="row between sm muted" style={{ marginTop: 6 }}>
        <span>{shortDate(weights[0].day)}</span>
        <span>{shortDate(weights[weights.length - 1].day)}</span>
      </div>
    </>
  );
}
