import Link from "next/link";
import { shortDate } from "@/lib/format";

/** Affiché à la place de la séance et de l'alimentation quand l'abonnement n'est plus en cours. */
export function Locked({ end, what }: { end: string | null; what: string }) {
  return (
    <main className="wrap page" style={{ maxWidth: 640 }}>
      <h1>{what}</h1>
      <div className="card note grid" role="status">
        <h2 style={{ margin: 0 }}>Abonnement terminé</h2>
        <p style={{ margin: 0 }}>
          {end ? `Depuis le ${shortDate(end)}, ton` : "Ton abonnement n'est plus actif : ton"} programme et ton plan alimentaire sont en
          pause. Ils reviennent dès que ton coach renouvelle ton abonnement.
        </p>
        <p className="muted sm" style={{ margin: 0 }}>Passe à l&apos;accueil de la salle ou appelle le 04 42 06 49 48.</p>
        <div className="row">
          <a className="btn" href="tel:+33442064948">Appeler la salle</a>
          <Link className="btn g" href="/espace/progres">Voir mes progrès</Link>
        </div>
      </div>
    </main>
  );
}
