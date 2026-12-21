import type { Input } from "./model";
const integer = (x: unknown): x is number =>
  Number.isInteger(x) && Number(x) >= -2147483648 && Number(x) <= 2147483647;
const numbers = (x: unknown): x is number[] => Array.isArray(x) && x.every(integer);
const sorted = (x: unknown): x is number[] => numbers(x) && x.every((v, i) => !i || x[i - 1] <= v);
export function operations(id: number, input: Input) {
  if (!Array.isArray(input.ops)) throw Error("Enter operations as a JSON array.");
  return input.ops.map((raw, index) => {
    const text =
      typeof raw === "string"
        ? raw
        : raw && typeof raw.op === "string"
          ? [raw.op, raw.key, raw.val].filter((x) => x !== undefined).join(" ")
          : "";
    const [name, ...args] = text.trim().split(/\s+/);
    const op = name.toLowerCase();
    const lengths: Record<string, number> =
      id === 622
        ? { en: 1, enqueue: 1, de: 0, dequeue: 0, front: 0, rear: 0, isempty: 0, isfull: 0 }
        : { get: 1, put: 2 };
    if (lengths[op] !== args.length || args.some((a) => !/^[-+]?\d+$/.test(a) || !integer(Number(a))))
      throw Error(
        "Invalid operation " +
          (index + 1) +
          ". " +
          (id === 622
            ? 'Use "en 3", "de", "Front", "Rear", "isEmpty", "isFull".'
            : 'Use "put 1 10" or "get 1".'),
      );
    return { op, key: Number(args[0]), value: Number(args[1]), text };
  });
}
export function validateList(id: number, x: Input): string | null {
  if ([146, 460, 622].includes(id)) {
    const capacity = id === 146 ? x.capacity : id === 460 ? x.cap : x.k;
    if (!integer(capacity) || capacity < (id === 460 ? 0 : 1)) return "Enter a valid integer capacity.";
    if (id === 622 && capacity > 512) return "Use at most 512 visible queue slots.";
    try {
      operations(id, x);
    } catch (e) {
      return (e as Error).message;
    }
    return null;
  }
  if (id === 23)
    return Array.isArray(x.lists) && x.lists.every(sorted)
      ? null
      : "Enter a JSON array of sorted integer arrays.";
  if (id === 2 || id === 21) {
    if (!numbers(x.l1) || !numbers(x.l2)) return "Both lists must contain integers.";
    if (id === 2)
      return [...x.l1, ...x.l2].every((v) => v >= 0 && v < 10) ? null : "Use one digit (0–9) per node.";
    return sorted(x.l1) && sorted(x.l2) ? null : "Both inputs must be sorted.";
  }
  if (id === 114) {
    if (!Array.isArray(x.tree)) return "Enter a level-order tree.";
    let available = 1;
    for (const v of x.tree) {
      if (v !== null && (!integer(v) || available <= 0))
        return "Check the level-order tree for missing parents or non-integers.";
      if (available > 0) available += v === null ? -1 : 1;
    }
    return null;
  }
  const a = id === 287 ? x.nums : [143, 206, 2807].includes(id) ? x.head : x.values;
  if (!numbers(a)) return "Enter integer node values.";
  const n = a.length;
  if (id === 287) {
    const repeats = new Set<number>(),
      seen = new Set<number>();
    for (const v of a) {
      if (v < 1 || v >= n) return "For n + 1 items, each value must be in 1…n.";
      if (seen.has(v)) repeats.add(v);
      seen.add(v);
    }
    if (repeats.size !== 1) return "Provide exactly one distinct repeated number.";
  }
  if (id === 2807 && a.some((v) => v < 1)) return "GCD nodes must have positive values.";
  if (id === 141 && (!integer(x.pos) || x.pos < -1 || x.pos >= n))
    return "Choose -1 for no cycle, or an existing zero-based node index.";
  if (
    id === 138 &&
    x.random !== undefined &&
    (!Array.isArray(x.random) ||
      x.random.length !== n ||
      x.random.some((v) => v !== null && (!integer(v) || v < -1 || v >= n)))
  )
    return "Use one random target per node. Enter its zero-based index, or -1 for null.";
  if (id === 19 && (!integer(x.n) || x.n < 1 || x.n > n)) return "n must be between 1 and the list length.";
  if (id === 92 && (!integer(x.left) || !integer(x.right) || x.left < 1 || x.right > n || x.left > x.right))
    return "Use one-based positions 1 ≤ left ≤ right ≤ list length.";
  if (id === 25 && (!integer(x.k) || x.k < 1)) return "k must be a positive integer.";
  if (id === 61 && (!integer(x.k) || x.k < 0)) return "k must be a nonnegative integer.";
  if (id === 82 && !sorted(a)) return "Use sorted node values so duplicate runs are adjacent.";
  if (id === 86 && !integer(x.x)) return "The partition pivot must be an integer.";
  return null;
}
