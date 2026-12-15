import { AppShell } from "@/components/AppShell";
import { requireCoach } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function CoachLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCoach();
  return (
    <AppShell
      who={`Coach · ${user.name}`}
      home="/coach"
      tabs={[
        { href: "/coach", label: "Membres", icon: "users" },
        { href: "/coach/exercices", label: "Exercices", icon: "camera" },
        { href: "/coach/programmes", label: "Programmes", icon: "list" },
        { href: "/coach/nutrition", label: "Nutrition", icon: "food" },
      ]}
    >
      <main className="wrap page">{children}</main>
    </AppShell>
  );
}
