import { variableChanges } from "@/engine/simulation/diff";

/** What this step changed, as old → new. */
export function VariableDiff({ prev, next }: { prev: Record<string, unknown>; next: Record<string, unknown> }) {
  const changes = variableChanges(prev, next);
  if (!changes.length) return null;
  return (
    <ul aria-label="Changed variables" className="flex flex-wrap justify-center gap-1.5 font-mono text-[11px]">
      {changes.map(({ name, from, to }) => (
        <li key={name} className="max-w-full truncate rounded border border-(--border-strong) px-2 py-0.5" title={`${name}: ${from} → ${to}`}>
          <strong>{name}</strong> <span className="text-(--text-muted)">{from}</span> → <span className="font-semibold text-(--accent)">{to}</span>
        </li>
      ))}
    </ul>
  );
}
