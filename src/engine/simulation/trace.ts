type Item = string | number;
export interface SeqChange {
  added: Item[];
  removed: Item[];
  /** How many of the removed items left from the front. */
  front: number;
}

/** What changed between two snapshots of a stack, queue or deque: the longest surviving run stays. */
export function diffSequence(prev: Item[], next: Item[]): SeqChange {
  let front = prev.length;
  let kept = 0;
  for (let start = 0; start < prev.length; start++) {
    let n = 0;
    while (n < next.length && start + n < prev.length && prev[start + n] === next[n]) n++;
    if (n > kept) {
      front = start;
      kept = n;
    }
  }
  return { added: next.slice(kept), removed: [...prev.slice(0, front), ...prev.slice(front + kept)], front };
}

/** Adds stack/queue changes and the matrix visit order to a step's data structures. */
export function annotate(
  prev: Record<string, unknown>,
  next: Record<string, unknown>,
  highlights: { target: string; key: string | number; color: string }[],
) {
  for (const name of ["stack", "queue"] as const) {
    const items = next[name];
    if (!Array.isArray(items)) continue;
    const before = Array.isArray(prev[name]) ? (prev[name] as Item[]) : [];
    const change = diffSequence(before, items as Item[]);
    next[`${name}Change`] = change;
    // A running count of front removals gives each queued item a stable identity.
    if (name === "queue") next.queueOffset = Number(prev.queueOffset ?? 0) + change.front;
  }

  // Trail only for traversals; DP tables carry a formula, choices or arrows.
  const grid = next.grid;
  if (!Array.isArray(grid) || next.formula || next.dpChoices || next.arrows) return;
  const shape = (g: unknown) => (Array.isArray(g) ? `${g.length}x${(g[0] as unknown[] | undefined)?.length}` : "");
  const same = shape(prev.grid) === shape(grid) && prev.gridTitle === next.gridTitle;
  const trail = same && Array.isArray(prev.trail) ? [...(prev.trail as string[])] : [];
  const current = highlights.find((h) => h.target === "cell" && h.color === "blue");
  if (current && !trail.includes(String(current.key))) trail.push(String(current.key));
  next.trail = trail;
}
