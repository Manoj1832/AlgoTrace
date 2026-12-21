import type { SeqChange } from "@/engine/simulation/trace";

/** One line saying what just entered and left the structure. */
export function ChangeStrip({ change, add, remove }: { change?: SeqChange; add: string; remove: string }) {
  if (!change || (!change.added.length && !change.removed.length)) return null;
  return (
    <output className="flex flex-wrap justify-center gap-2 border-t border-[var(--border-subtle)] px-2 py-1 font-mono text-[11px] font-semibold">
      {change.removed.length > 0 && (
        <span className="text-[var(--hl-red)]">
          − {remove} {change.removed.join(", ")}
        </span>
      )}
      {change.added.length > 0 && (
        <span className="text-[var(--hl-green)]">
          + {add} {change.added.join(", ")}
        </span>
      )}
    </output>
  );
}
