"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ tabs }: { tabs: { href: string; label: string; svg: React.ReactNode; external?: boolean }[] }) {
  const path = usePathname();
  // L'onglet actif est celui dont l'adresse est le plus long préfixe du chemin courant
  const active = tabs.filter((t) => !t.external).filter((t) => path === t.href || path.startsWith(t.href + "/")).sort((a, b) => b.href.length - a.href.length)[0];
  return (
    <nav className="nav" aria-label="Navigation principale">
      {tabs.map((t) =>
        t.external ? (
          // Site externe (boutique) : nouvel onglet, l'appli reste ouverte
          <a key={t.href} href={t.href} target="_blank" rel="noopener noreferrer">
            {t.svg}
            {t.label}
            <span className="sr-only"> (ouvre le site de la salle dans un nouvel onglet)</span>
          </a>
        ) : (
          <Link key={t.href} href={t.href} aria-current={active?.href === t.href ? "page" : undefined}>
            {t.svg}
            {t.label}
          </Link>
        )
      )}
    </nav>
  );
}
