import Link from "next/link";
import Image from "next/image";
import { Icons, type IconName } from "./icons";
import { NavLinks } from "./NavLinks";
import { logout } from "@/app/connexion/actions";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function AppShell({ who, home, tabs, children }: { who: string; home: string; tabs: { href: string; label: string; icon: IconName; external?: boolean }[]; children: React.ReactNode }) {
  return (
    <div>
      <header className="bar">
        <div className="wrap">
          <Link href={home}><Image src="/logo.png" alt="Atoll Form Park" width={67} height={38} priority /></Link>
          <div className="who">
            {who}
            <form action={logout}><SubmitButton className="btn g s" pendingLabel="Un instant…">Déconnexion</SubmitButton></form>
          </div>
        </div>
      </header>
      {children}
      <NavLinks tabs={tabs.map((t) => ({ ...t, svg: Icons[t.icon] }))} />
    </div>
  );
}
