"use client";

/** Erreur inattendue : message clair qui reste affiché, avec une action pour réessayer. */
export function ErrorView({ reset }: { reset: () => void }) {
  return (
    <div className="wrap page" style={{ maxWidth: 560 }}>
      <div className="card grid" role="alert">
        <h1 style={{ margin: 0 }}>Oups</h1>
        <p style={{ margin: 0 }}>Cette page n&apos;a pas pu se charger. Vérifiez votre connexion puis réessayez.</p>
        <div className="row"><button className="btn" onClick={reset}>Réessayer</button><a className="btn g" href="/">Accueil</a></div>
      </div>
    </div>
  );
}
