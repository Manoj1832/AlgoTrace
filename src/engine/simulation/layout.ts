/** x-rank of each present node in a heap-indexed tree (in-order), so skewed trees stay narrow. */
export function inorderRanks(nodes: unknown[]): Map<number, number> {
  const ranks = new Map<number, number>();
  const walk = (i: number) => {
    if (i >= nodes.length || nodes[i] === null || nodes[i] === undefined) return;
    walk(2 * i + 1);
    ranks.set(i, ranks.size);
    walk(2 * i + 2);
  };
  walk(0);
  return ranks;
}

/** Longest-path layer per node, or null when the graph has a cycle. */
export function dagLayers(ids: string[], edges: { from: string | number; to: string | number }[]): Map<string, number> | null {
  const indegree = new Map(ids.map((id) => [id, 0]));
  const known = edges
    .map((e) => [String(e.from), String(e.to)])
    .filter(([a, b]) => indegree.has(a) && indegree.has(b));
  for (const [, b] of known) indegree.set(b, indegree.get(b)! + 1);
  const layer = new Map(ids.map((id) => [id, 0]));
  const queue = ids.filter((id) => indegree.get(id) === 0);
  for (let head = 0; head < queue.length; head++) {
    const a = queue[head];
    for (const [from, b] of known) {
      if (from !== a) continue;
      layer.set(b, Math.max(layer.get(b)!, layer.get(a)! + 1));
      indegree.set(b, indegree.get(b)! - 1);
      if (indegree.get(b) === 0) queue.push(b);
    }
  }
  return queue.length === ids.length ? layer : null;
}
