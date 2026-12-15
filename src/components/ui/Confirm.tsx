"use client";
import { useEffect } from "react";

export function Confirm({ message, onConfirm, onCancel, label = "Confirmer" }: { message: string; onConfirm: () => void; onCancel: () => void; label?: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onCancel]);
  return (
    <div className="dlg" role="dialog" aria-modal="true">
      <div className="card grid">
        <p style={{ fontSize: 18, margin: 0 }}>{message}</p>
        <div className="row">
          <button className="btn r" onClick={onConfirm} autoFocus>{label}</button>
          <button className="btn g" onClick={onCancel}>Annuler</button>
        </div>
      </div>
    </div>
  );
}
