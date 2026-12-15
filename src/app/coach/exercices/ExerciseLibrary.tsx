"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { Media } from "@/components/Media";
import { Status } from "@/components/ui/Status";
import { Confirm } from "@/components/ui/Confirm";
import { MUSCLES, type Exercise } from "@/lib/types";
import { deleteExercise, saveExercise } from "../actions";
import { Ico } from "@/components/Ico";

const EMPTY: Exercise = { id: "", name: "", muscle: "Jambes", equipment: "", cues: "", mediaUrl: null, mediaType: null };

export function ExerciseLibrary({ exercises }: { exercises: Exercise[] }) {
  const [filter, setFilter] = useState("");
  const [edit, setEdit] = useState<Exercise | null>(null);
  const list = exercises.filter((e) => !filter || e.muscle === filter);
  return (
    <>
      <div className="row between">
        <h1 style={{ margin: 0 }}>Exercices</h1>
        <button className="btn" onClick={() => setEdit(EMPTY)}><Ico name="plus" />Nouvel exercice</button>
      </div>
      <p className="muted sm" style={{ margin: 0 }}>
        Photographiez ou filmez chaque machine de la salle : les vidéos tournent en boucle dans l&apos;appli du membre, comme un GIF.
      </p>
      <div className="row">
        {["", ...MUSCLES].map((m) => (
          <button key={m} aria-pressed={filter === m} className={`btn s${filter === m ? "" : " g"}`} onClick={() => setFilter(m)}>{m || "Tous"}</button>
        ))}
      </div>
      <div className="exg">
        {list.map((e) => (
          <div className="card grid" key={e.id} style={{ gap: 8, padding: 12 }}>
            <Media ex={e} />
            <b>{e.name}</b>
            <span className="sm muted">{e.muscle} · {e.equipment}</span>
            <button className="btn g s" onClick={() => setEdit(e)}>{e.mediaUrl ? "Modifier" : "Ajouter la photo / vidéo"}</button>
          </div>
        ))}
      </div>
      {edit && <ExerciseDialog key={edit.id || "new"} initial={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function ExerciseDialog({ initial, onClose }: { initial: Exercise; onClose: () => void }) {
  const router = useRouter();
  const [e, setE] = useState(initial);
  const [progress, setProgress] = useState<number | null>(null);
  const [state, setState] = useState<{ error?: string; ok?: string }>();
  const [ask, setAsk] = useState(false);
  const [pending, start] = useTransition();
  const set = (patch: Partial<Exercise>) => setE((x) => ({ ...x, ...patch }));

  async function onFile(file: File | undefined) {
    if (!file) return;
    setState(undefined);
    setProgress(0);
    try {
      const blob = await upload(`exercices/${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        onUploadProgress: (p) => setProgress(Math.round(p.percentage)),
      });
      set({ mediaUrl: blob.url, mediaType: file.type.startsWith("video") ? "video" : "image" });
    } catch (err) {
      setState({ error: `Envoi impossible : ${(err as Error).message}` });
    } finally {
      setProgress(null);
    }
  }

  const save = () =>
    start(async () => {
      const r = await saveExercise({ ...e, id: e.id || null });
      if (r.error) return setState(r);
      router.refresh();
      onClose();
    });

  return (
    <div className="dlg" role="dialog" aria-modal="true" aria-label="Exercice">
      <div className="card grid">
        <h2 style={{ margin: 0 }}>{e.id ? "Modifier l'exercice" : "Nouvel exercice"}</h2>
        <Media ex={e} />
        <label>
          Photo, GIF ou vidéo de la machine
          <input type="file" accept="image/*,video/*" capture="environment" onChange={(ev) => onFile(ev.target.files?.[0])} />
        </label>
        {progress !== null && <div className="prog" aria-label="Envoi en cours"><i style={{ width: `${progress}%` }} /></div>}
        {e.mediaUrl && <button className="btn g s" style={{ justifySelf: "start" }} onClick={() => set({ mediaUrl: null, mediaType: null })}>Retirer le média</button>}
        <label>Nom<input value={e.name} onChange={(ev) => set({ name: ev.target.value })} required /></label>
        <div className="f2">
          <label>Groupe musculaire
            <select value={e.muscle} onChange={(ev) => set({ muscle: ev.target.value })}>{MUSCLES.map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <label>Machine / matériel<input value={e.equipment} onChange={(ev) => set({ equipment: ev.target.value })} /></label>
        </div>
        <label>Consignes d&apos;exécution<textarea value={e.cues} onChange={(ev) => set({ cues: ev.target.value })} /></label>
        <Status state={state} />
        <div className="row">
          <button className="btn" disabled={pending || progress !== null} onClick={save}>Enregistrer</button>
          <button className="btn g" onClick={onClose}>Annuler</button>
          {e.id && <button className="btn r" style={{ marginLeft: "auto" }} onClick={() => setAsk(true)}>Supprimer</button>}
        </div>
      </div>
      {ask && (
        <Confirm
          message="Supprimer cet exercice ? Il sera retiré de tous les programmes."
          label="Supprimer"
          onCancel={() => setAsk(false)}
          onConfirm={() => start(async () => { await deleteExercise(e.id); router.refresh(); onClose(); })}
        />
      )}
    </div>
  );
}
