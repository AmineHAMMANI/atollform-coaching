import Link from "next/link";
import { NewMemberForm } from "./NewMemberForm";

export const metadata = { title: "Nouveau membre" };

export default function NewMember() {
  return (
    <>
      <div><Link className="btn g s" href="/coach">← Membres</Link></div>
      <h1>Nouveau membre</h1>
      <p className="muted" style={{ marginTop: -10 }}>Le membre se connectera avec cet e-mail et ce mot de passe. Vous lui créerez ensuite son programme et son plan alimentaire.</p>
      <NewMemberForm />
    </>
  );
}
