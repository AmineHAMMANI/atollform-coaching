// Petites icônes SVG (trait 2 px, une seule famille) à la place des caractères ✓ ← → ↑ ↓ ✕ +.
// Décoratives : masquées des lecteurs d'écran ; le bouton porte le texte ou un aria-label.
const paths = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  back: "M15 18l-6-6 6-6",
  next: "M9 6l6 6-6 6",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  x: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
} as const;

export function Ico({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
