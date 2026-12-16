import Image from "next/image";
import Link from "next/link";
import styles from "./site.module.css";
import { BOUTIQUE_URL } from "@/lib/config";

const OFFERS = [
  { name: "Formule Classique", price: "34,90 €", unit: "/mois · engagement 12 mois", items: ["Musculation et cardio", "Accès illimité 7j/7 de 6h à 23h", "Cours collectifs en option : +10 €/mois"] },
  { name: "Formule Liberté", price: "44,90 €", unit: "/mois · sans engagement", items: ["Musculation et cardio", "Accès illimité 7j/7 de 6h à 23h", "Cours collectifs illimités inclus"], best: true },
  { name: "Pass Famille", price: "dès 49,90 €", unit: "/mois · abonnement groupé", items: ["Même accès que la Classique", "Pour toute la famille", "Cours collectifs en option : +10 €/mois"] },
  { name: "Pass UNO", price: "19,90 €", unit: "", items: ["1 accès salle par semaine", "De 6h à 23h", "Cours collectifs inclus"] },
];

const STEPS = [
  ["Bilan avec le coach", "Objectif, niveau, disponibilités : on définit ensemble ton plan."],
  ["Démos filmées en salle", "Le coach filme chaque machine et chaque exercice. Tu les retrouves en boucle dans l'appli."],
  ["Ton programme à toi", "Séries, répétitions, temps de repos, charges et consignes, pensés pour toi seul."],
  ["Alimentation et suivi", "Ton plan repas avec tes macros, ton poids et tes charges. Ton coach suit ta progression."],
];

export default function Home() {
  return (
    <>
      <header className={styles.top}>
        <div className="wrap">
          <Image src="/logo.png" alt="Atoll Form Park Vitrolles" width={81} height={46} priority />
          <nav>
            <a className={styles.lk} href="#coaching">Coaching</a>
            <a className={styles.lk} href="#tarifs">Tarifs</a>
            <a className={styles.lk} href="#contact">Contact</a>
            <a className="btn g s" href={BOUTIQUE_URL} target="_blank" rel="noopener noreferrer">Boutique</a>
            <Link className="btn s" href="/connexion">Espace membre</Link>
          </nav>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.stripe} />
        <div className="wrap">
          <div className={styles.heroText}>
            <span className="tag y">Coaching personnalisé</span>
            <h1>Ton programme.<br /><b>Nos machines.</b><br />Ton appli.</h1>
            <p>Ton coach filme les exercices sur les machines de la salle, construit ton programme complet — séries, répétitions, repos, charges — et ton plan alimentaire. Tu suis tout dans l&apos;appli, séance après séance.</p>
            <div className="row" style={{ marginTop: 18 }}>
              <Link className="btn" href="/connexion">Ouvrir l&apos;appli</Link>
              <a className="btn g" href="#tarifs">Voir les tarifs</a>
            </div>
          </div>
          <div className={styles.phone} aria-hidden="true">
            <div className={styles.scr}>
              <div className="row between"><b className="ttl" style={{ fontSize: 22, margin: 0 }}>SÉANCE A</b><span className="tag y">32:14</span></div>
              <div className="media"><svg className="demo" viewBox="0 0 120 80"><g className="bar1" fill="currentColor"><rect x="10" y="34" width="100" height="6" rx="3" /><rect x="14" y="22" width="10" height="30" rx="3" /><rect x="96" y="22" width="10" height="30" rx="3" /></g></svg></div>
              <b>Presse à cuisses</b>
              <span className="sm muted">3 × 12 · repos 90 s · 60 kg</span>
              <div className="prog"><i style={{ width: "45%" }} /></div>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.sec} ${styles.cr}`} id="coaching">
        <div className="wrap">
          <h2 className={styles.h2}>Comment ça marche</h2>
          <div className={styles.steps}>
            {STEPS.map(([t, d], i) => (
              <div className="card" key={t}><b className={styles.n}>{i + 1}</b><h3>{t}</h3><p style={{ margin: 0 }}>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sec} id="tarifs">
        <div className="wrap">
          <h2 className={styles.h2}>Tarifs</h2>
          <p className="muted">Accès salle 7j/7, de 6h à 23h. Le coaching personnalisé avec l&apos;appli se réserve à l&apos;accueil.</p>
          <div className={styles.offers}>
            {OFFERS.map((o) => (
              <div className="card" key={o.name} style={o.best ? { border: "2px solid var(--y)" } : undefined}>
                {o.best && <span className="tag y">Sans engagement</span>}
                <h3 style={{ marginTop: 8 }}>{o.name}</h3>
                <div className={styles.price}>{o.price}</div>
                <div className="sm muted">{o.unit}</div>
                <ul>{o.items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className="card y row between" style={{ marginTop: 14 }}>
            <div><h3 style={{ margin: 0, fontSize: 28 }}>Coaching + appli</h3><span>Programme et plan alimentaire personnalisés — tarif à l&apos;accueil.</span></div>
            <Link className="btn dk" href="/connexion">Espace membre</Link>
          </div>
        </div>
      </section>

      <footer className={styles.foot} id="contact">
        <div className="wrap">
          <div><Image src="/logo.png" alt="" width={123} height={70} /><p className="muted sm">Salle de musculation et cardio à Vitrolles.</p></div>
          <div><h3>Adresse</h3>11 rue de Madrid<br />13127 Vitrolles</div>
          <div><h3>Horaires</h3>7j/7 · 6h – 23h<br />Tél. <a href="tel:+33442064948">04 42 06 49 48</a></div>
          <div><h3>Suivez-nous</h3><a href="https://www.instagram.com/atollformpark_vitrolles/">Instagram @atollformpark_vitrolles</a><br /><a href={BOUTIQUE_URL} target="_blank" rel="noopener noreferrer">Boutique et site de la salle</a></div>
        </div>
      </footer>
    </>
  );
}
