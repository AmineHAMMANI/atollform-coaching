"use client";
import { useOptimistic, useTransition } from "react";
import type { Meal } from "@/lib/types";
import { setWater, toggleMeal } from "../actions";
import { Ico } from "@/components/Ico";

export function NutritionToday({ meals, done, water }: { meals: Meal[]; done: number[]; water: number }) {
  const [, start] = useTransition();
  const [d, setD] = useOptimistic(done, (cur, i: number) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));
  const [wt, setWt] = useOptimistic(water, (_, n: number) => n);
  return (
    <>
      <div className="card">
        <h3>Aujourd&apos;hui · {meals.filter((_, i) => d.includes(i)).length}/{meals.length} repas</h3>
        <div className="list">
          {meals.map((m, i) => {
            const ok = d.includes(i);
            return (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0" }}>
                <button
                  aria-pressed={ok}
                  aria-label={`${m.name} pris`}
                  onClick={() => start(async () => { setD(i); await toggleMeal(i); })}
                  style={{ width: 44, height: 44, flex: "none", display: "grid", placeItems: "center", borderRadius: "50%", border: `2px solid ${ok ? "var(--ok)" : "var(--line)"}`, background: ok ? "var(--ok)" : "none", color: ok ? "#111" : undefined, fontWeight: 800 }}
                ><Ico name="check" /></button>
                <div>
                  <b>{m.name}</b> <span className="sm muted">{m.time}</span>
                  <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{m.foods.split("\n").filter(Boolean).map((f, j) => <li key={j}>{f}</li>)}</ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="card">
        <h3>Hydratation · {(wt * 0.25).toLocaleString("fr-FR")} L</h3>
        <div className="row" style={{ gap: 6 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <button key={i} aria-label={`${i + 1} verre${i ? "s" : ""}`}
              onClick={() => start(async () => { const n = wt === i + 1 ? i : i + 1; setWt(n); await setWater(n); })}
              style={{ width: 44, height: 52, borderRadius: "8px 8px 14px 14px", border: "2px solid var(--water)", background: i < wt ? "var(--water)" : "none" }} />
          ))}
        </div>
        <p className="sm muted">1 verre = 25 cl</p>
      </div>
    </>
  );
}
