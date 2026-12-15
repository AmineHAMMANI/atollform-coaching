import Link from "next/link";
export default function NotFound() {
  return <main className="wrap page" style={{ maxWidth: 560 }}><h1>Page introuvable</h1><div><Link className="btn" href="/">Retour à l&apos;accueil</Link></div></main>;
}
