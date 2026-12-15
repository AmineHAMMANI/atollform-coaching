import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function Connexion() {
  const user = await currentUser().catch(() => null);
  if (user) redirect(user.role === "coach" ? "/coach" : "/espace");
  return (
    <main className="wrap page" style={{ maxWidth: 460, paddingTop: 48 }}>
      <Link href="/" style={{ justifySelf: "center" }}><Image src="/logo.png" alt="Atoll Form Park" width={160} height={91} priority /></Link>
      <div className="card grid">
        <h1 style={{ margin: 0 }}>Connexion</h1>
        <p className="muted sm" style={{ margin: 0 }}>Membres et coachs : utilisez les identifiants donnés par la salle.</p>
        <LoginForm />
      </div>
      <p className="muted sm" style={{ textAlign: "center" }}>Mot de passe oublié ? Demandez au coach de le réinitialiser.</p>
    </main>
  );
}
