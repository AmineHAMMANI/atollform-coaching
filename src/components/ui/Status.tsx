export function Status({ state }: { state?: { error?: string; ok?: string } }) {
  if (state?.error) return <p className="err" role="alert" style={{ margin: 0 }}>{state.error}</p>;
  if (state?.ok) return <p role="status" style={{ margin: 0, color: "var(--ok)", fontWeight: 700 }}>{state.ok}</p>;
  return null;
}
