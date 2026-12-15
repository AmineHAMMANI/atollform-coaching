/** Squelette affiché pendant le chargement d'une page : garde la place, annoncé aux lecteurs d'écran. */
export function PageSkeleton({ inLayout = false }: { inLayout?: boolean }) {
  const Tag = inLayout ? "div" : "main";
  return (
    <Tag className={inLayout ? "grid" : "wrap page"} aria-busy="true">
      <span className="sr-only" role="status">Chargement…</span>
      <div className="sk" style={{ height: 40, width: "60%" }} />
      <div className="sk" style={{ height: 160 }} />
      <div className="sk" style={{ height: 96 }} />
      <div className="sk" style={{ height: 96 }} />
    </Tag>
  );
}
