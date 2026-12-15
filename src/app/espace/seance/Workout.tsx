"use client";
import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Media } from "@/components/Media";
import { Confirm } from "@/components/ui/Confirm";
import type { Exercise, LoggedSet, ProgramItem } from "@/lib/types";
import { finishWorkout } from "../actions";
import s from "./workout.module.css";
import { Ico } from "@/components/Ico";

interface Props {
  userId: string;
  programId: string;
  dayIndex: number;
  dayName: string;
  items: (ProgramItem & { ex: Exercise | null })[];
}
interface State { startedAt: number; i: number; sets: { kg: string; reps: string; done: boolean }[][] }

/** Séance guidée : chrono, démo en boucle, saisie des séries, minuteur de repos. Reprise possible après rechargement. */
export function Workout({ userId, programId, dayIndex, dayName, items }: Props) {
  const router = useRouter();
  const key = `atoll-seance-${userId}-${programId}-${dayIndex}`;
  const fresh = (): State => ({ startedAt: Date.now(), i: 0, sets: items.map((it) => Array.from({ length: Math.max(1, it.sets) }, () => ({ kg: it.kg ? String(it.kg) : "", reps: String(parseInt(it.reps) || ""), done: false }))) });
  const [w, setW] = useState<State | null>(null);
  const [now, setNow] = useState(Date.now());
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  // Reprend une séance en cours sur ce téléphone, sinon en démarre une
  useEffect(() => {
    let saved: State | null = null;
    try { saved = JSON.parse(localStorage.getItem(key) ?? "null"); } catch {}
    setW(saved && saved.sets?.length === items.length ? saved : fresh());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => { if (w) try { localStorage.setItem(key, JSON.stringify(w)); } catch {} }, [w, key]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (restEnd && now >= restEnd) { setRestEnd(null); try { navigator.vibrate?.(400); } catch {} }
  }, [now, restEnd]);

  const edit = useCallback((fn: (d: State) => void) => setW((c) => { if (!c) return c; const n = structuredClone(c); fn(n); return n; }), []);

  if (!w) return <main className="wrap page"><p className="muted">Chargement de la séance…</p></main>;
  if (done)
    return (
      <main className="wrap page" style={{ maxWidth: 560, textAlign: "center" }}>
        <h1 style={{ fontSize: 48 }}>Séance terminée !</h1>
        <p>Bravo, ta séance est enregistrée. Ton coach la voit dans ton suivi.</p>
        <div><button className="btn" onClick={() => router.push("/espace")}>Retour à l&apos;accueil</button></div>
      </main>
    );

  const it = items[w.i];
  const flat = w.sets.flat();
  const sec = Math.floor((now - w.startedAt) / 1000);
  const clock = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  const toggle = (si: number) => {
    const wasDone = w.sets[w.i][si].done;
    edit((d) => { d.sets[d.i][si].done = !wasDone; });
    if (!wasDone && it.rest > 0) setRestEnd(Date.now() + it.rest * 1000);
  };
  const finish = () => start(async () => {
    const sets: LoggedSet[][] = w.sets.map((ss) => ss.map((x) => ({ kg: Number(x.kg.replace(",", ".")) || 0, reps: parseInt(x.reps) || 0, done: x.done })));
    const r = await finishWorkout({ programId, dayIndex, startedAt: w.startedAt, sets });
    if (r.error) return setError(r.error);
    try { localStorage.removeItem(key); } catch {}
    setDone(true);
    router.refresh();
  });

  return (
    <>
      <div className="wrap"><div className={s.chrono}><span>{dayName} · {w.i + 1}/{items.length}</span><span className={s.t} aria-label="Durée de la séance">{clock}</span></div></div>
      <main className="wrap page" style={{ maxWidth: 720 }}>
        <div className="prog"><i style={{ width: `${(flat.filter((x) => x.done).length / flat.length) * 100}%` }} /></div>
        <Media ex={it.ex} />
        <div>
          <h1 style={{ margin: 0 }}>{it.ex?.name ?? "Exercice"}</h1>
          <span className="muted">{it.sets} × {it.reps} · repos {it.rest} s{it.kg ? ` · ${it.kg} kg conseillés` : ""} · tempo {it.tempo}</span>
        </div>
        {it.ex?.cues && <div className="card sm"><b>Consignes :</b> {it.ex.cues}</div>}
        {it.note && <div className="card note sm"><b>Note du coach :</b> {it.note}</div>}
        <div className="card">
          <div className={`${s.set} sm muted`}><span>Série</span><span>Charge (kg)</span><span>Répétitions</span><span /></div>
          {w.sets[w.i].map((x, si) => (
            <div className={`${s.set}${x.done ? ` ${s.done}` : ""}`} key={si}>
              <b>{si + 1}</b>
              <input inputMode="decimal" value={x.kg} aria-label={`Charge série ${si + 1}`} onChange={(e) => edit((d) => { d.sets[d.i][si].kg = e.target.value; })} />
              <input inputMode="numeric" value={x.reps} aria-label={`Répétitions série ${si + 1}`} onChange={(e) => edit((d) => { d.sets[d.i][si].reps = e.target.value; })} />
              <button className={s.ck} onClick={() => toggle(si)} aria-pressed={x.done} aria-label={`Valider la série ${si + 1}`}><Ico name="check" /></button>
            </div>
          ))}
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="row between">
          <button className="btn g" disabled={w.i === 0} onClick={() => edit((d) => { d.i--; })}><Ico name="back" />Précédent</button>
          {w.i < items.length - 1
            ? <button className="btn" onClick={() => edit((d) => { d.i++; })}>Exercice suivant <Ico name="next" /></button>
            : <button className="btn" disabled={pending} onClick={finish}>{pending ? "Enregistrement…" : "Terminer la séance"}</button>}
        </div>
        <div className="row" style={{ flexWrap: "nowrap", overflowX: "auto" }}>
          {items.map((x, i) => (
            <button key={i} className={`btn s${i === w.i ? "" : " g"}`} style={{ flex: "none" }} onClick={() => edit((d) => { d.i = i; })}>{i + 1}. {x.ex?.name}</button>
          ))}
        </div>
        <button className="btn g s" style={{ justifySelf: "start" }} onClick={() => setAsk(true)}>Abandonner la séance</button>
      </main>
      {restEnd && (
        <div className={s.rest} role="timer" aria-live="polite">
          <div>
            <span className="muted">Repos</span>
            <div className={s.t}>{Math.max(0, Math.ceil((restEnd - now) / 1000))}</div>
            <div className="row" style={{ justifyContent: "center" }}>
              <button className="btn g" onClick={() => setRestEnd(restEnd + 15000)}>+15 s</button>
              <button className="btn" onClick={() => setRestEnd(null)}>Passer</button>
            </div>
          </div>
        </div>
      )}
      {ask && (
        <Confirm message="Abandonner la séance en cours ? Elle ne sera pas enregistrée." label="Abandonner" onCancel={() => setAsk(false)}
          onConfirm={() => { try { localStorage.removeItem(key); } catch {} router.push("/espace"); }} />
      )}
    </>
  );
}
