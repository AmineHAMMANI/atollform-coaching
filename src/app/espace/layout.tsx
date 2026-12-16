import { AppShell } from "@/components/AppShell";
import { requireMember } from "@/lib/auth/session";
import { BOUTIQUE_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireMember();
  return (
    <AppShell
      who={user.name}
      home="/espace"
      tabs={[
        { href: "/espace", label: "Accueil", icon: "home" },
        { href: "/espace/seance", label: "Séance", icon: "dumbbell" },
        { href: "/espace/nutrition", label: "Nutrition", icon: "food" },
        { href: "/espace/progres", label: "Progrès", icon: "chart" },
        { href: BOUTIQUE_URL, label: "Boutique", icon: "bag", external: true },
      ]}
    >
      {children}
    </AppShell>
  );
}
