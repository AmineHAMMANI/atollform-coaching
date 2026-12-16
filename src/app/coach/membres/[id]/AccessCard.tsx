"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { extendSubscription, setAccountDisabled, setSubscriptionEnd } from "../../actions";
import { Status } from "@/components/ui/Status";
import { Confirm } from "@/components/ui/Confirm";
import type { Access } from "@/lib/access";

interface Props {
  id: string;
  name: string;
  end: string | null;
  access: Access;
  endLabel: string | null;
}

/** Abonnement et accès du membre : date de fin, prolongation rapide, désactivation du compte. */
export function AccessCard({ id, name, end, access, endLabel }: Props) {
  const [date, setDate] = useState(end ?? "");
  const [state, setState] = useState<{ ok?: string; error?: string }>();
  const [ask, setAsk] = useState(false);
  const router = useRouter();
  // État d'attente local (pas lié au rafraîchissement de la page) + rafraîchissement explicite du statut
  const [pending, setPending] = useState(false);
  const run = async (fn: () => Promise<{ ok?: string; error?: string }>) => {
    setPending(true);
    try {
      setState(await fn());
      router.refresh();
    } catch {
      setState({ error: "Échec de l'enregistrement. Vérifiez la connexion et réessayez." });
    } finally {
      setPending(false);
    }
  };

  const status = access.disabled
    ? { label: "Compte désactivé", tone: "var(--r-text)" }
    : !access.active
      ? { label: `Abonnement expiré${endLabel ? ` le ${endLabel}` : ""}`, tone: "var(--r-text)" }
      : access.daysLeft === null
        ? { label: "Abonnement actif, sans date de fin", tone: "var(--ok)" }
        : { label: `Abonnement actif jusqu'au ${endLabel} (${access.daysLeft} j)`, tone: access.daysLeft <= 7 ? "var(--y)" : "var(--ok)" };

  return (
    <div className="card grid" style={{ borderLeft: `6px solid ${status.tone}` }}>
      <div className="row between">
        <h2 style={{ margin: 0 }}>Abonnement et accès</h2>
        <b style={{ color: status.tone }}>{status.label}</b>
      </div>
      <p className="sm muted" style={{ margin: 0 }}>
        Sans abonnement en cours, la séance et l&apos;alimentation de {name.split(" ")[0]} sont mises en pause (ses progrès restent visibles).
        Un compte désactivé ne peut plus se connecter.
      </p>
      <div className="row" style={{ alignItems: "end" }}>
        <label style={{ flex: 1, minWidth: 180 }}>Fin d&apos;abonnement
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setState(undefined); }} />
        </label>
        <button className="btn" disabled={pending || !date || date === end} aria-busy={pending} onClick={() => run(() => setSubscriptionEnd(id, date))}>Enregistrer</button>
      </div>
      <div className="row">
        {[1, 3, 6, 12].map((m) => (
          <button key={m} className="btn g s" disabled={pending} onClick={() => run(() => extendSubscription(id, m))}>+{m} mois</button>
        ))}
        <button className="btn g s" disabled={pending || end === null} onClick={() => { setDate(""); run(() => setSubscriptionEnd(id, null)); }}>Sans date de fin</button>
      </div>
      <Status state={state} />
      <div className="row" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
        {access.disabled ? (
          <button className="btn" disabled={pending} onClick={() => run(() => setAccountDisabled(id, false))}>Réactiver le compte</button>
        ) : (
          <button className="btn r" disabled={pending} onClick={() => setAsk(true)}>Désactiver le compte</button>
        )}
      </div>
      {ask && (
        <Confirm
          message={`Désactiver le compte de ${name} ? Il sera déconnecté et ne pourra plus se connecter. Ses données sont conservées et vous pourrez le réactiver.`}
          label="Désactiver"
          onCancel={() => setAsk(false)}
          onConfirm={() => { setAsk(false); run(() => setAccountDisabled(id, true)); }}
        />
      )}
    </div>
  );
}
