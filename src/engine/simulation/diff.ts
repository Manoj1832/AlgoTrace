/** The range a binary search is still considering, or null when the pointers are not one. */
export function searchRange(
  pointers: Record<string, number | string>,
  length: number,
  highlights: { target: string; key: string | number }[],
  target = "array",
): { lo: number; hi: number } | null {
  const pick = (...names: string[]) => names.map((n) => pointers[n]).find((v) => typeof v === "number") as number | undefined;
  const lo = pick("l", "lo", "low", "left");
  const hi = pick("r", "hi", "high", "right", "h");
  const mid = pick("m", "mid");
  if (lo === undefined || hi === undefined || mid === undefined) return null;
  if (lo < 0 || hi >= length || lo > mid || mid > hi) return null;
  // Searching on the answer (e.g. eating speed) uses values, not indices; require mid to be marked.
  return highlights.some((x) => x.target === target && x.key === mid) ? { lo, hi } : null;
}

/** Scalar variables whose value differs from the previous step. */
export function variableChanges(prev: Record<string, unknown>, next: Record<string, unknown>) {
  const scalar = (v: unknown) => ["number", "string", "boolean"].includes(typeof v);
  return Object.keys(next)
    .filter((k) => k in prev && scalar(prev[k]) && scalar(next[k]) && prev[k] !== next[k])
    .map((name) => ({ name, from: String(prev[name]), to: String(next[name]) }));
}
