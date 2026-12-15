"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ tabs }: { tabs: { href: string; label: string; svg: React.ReactNode }[] }) {
  const path = usePathname();
  // L'onglet actif est celui dont l'adresse est le plus long préfixe du chemin courant
  const active = tabs.filter((t) => path === t.href || path.startsWith(t.href + "/")).sort((a, b) => b.href.length - a.href.length)[0];
  return (
    <nav className="nav" aria-label="Navigation principale">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={active?.href === t.href ? "page" : undefined}>
          {t.svg}
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
