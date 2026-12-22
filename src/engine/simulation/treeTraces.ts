import type { Highlight, ProblemDefinition, SimulationStep } from "@/engine/types";
import { StepBuilder } from "./helpers";

type Tree = (number | null)[];
const kid = (i: number, side: 0 | 1) => 2 * i + 1 + side;
const has = (t: Tree, i: number) => t[i] !== null && t[i] !== undefined;
const set = (t: Tree, i: number, v: number | null) => {
  while (t.length <= i) t.push(null);
  t[i] = v;
};

/** Removes and returns the subtree at i as [relative path, value] pairs. */
function take(t: Tree, i: number, path = ""): [string, number][] {
  if (!has(t, i)) return [];
  const out: [string, number][] = [[path, t[i]!], ...take(t, kid(i, 0), path + "0"), ...take(t, kid(i, 1), path + "1")];
  t[i] = null;
  return out;
}
const put = (t: Tree, at: number, items: [string, number][]) =>
  items.forEach(([path, v]) => set(t, [...path].reduce((i, s) => kid(i, Number(s) as 0 | 1), at), v));

const trimmed = (t: Tree) => t.slice(0, t.findLastIndex((v) => v !== null && v !== undefined) + 1).map((v) => v ?? null);

function tracer(problem: ProblemDefinition, tree: Tree) {
  const sb = new StepBuilder();
  const code = problem.approaches[0];
  const line = (src: string, text: string) => {
    const n = src.split("\n").findIndex((l) => l.includes(text));
    return n < 0 ? [] : [n + 1];
  };
  const path: string[] = [];
  const done = new Set<number>();
  const out: number[] = [];
  const add = (
    at: number | null, operation: string, explanation: string,
    java: string, python = java, extra: Highlight[] = [], last = false,
  ) => {
    const highlights: Highlight[] = [
      ...[...done].map((key) => ({ target: "node" as const, key, color: "green" as const })),
      ...(at !== null && has(tree, at) ? [{ target: "node" as const, key: at, color: "blue" as const }] : []),
      ...extra,
    ];
    sb.add({
      operation, explanation,
      javaLines: line(code.javaCode, java), pythonLines: line(code.pythonCode, python),
      variables: at !== null && has(tree, at) ? { node: tree[at]!, depth: Math.floor(Math.log2(at + 1)) } : {},
      // The call stack is a companion panel beside the tree; its end is the running call.
      dataStructures: { tree, stack: path, stackTitle: "Call stack (top = running)", ...(problem.id < 200 ? { ans: out } : {}) },
      highlights: [...new Map(highlights.map((h) => [h.key, h])).values()],
      output: last ? (problem.id < 200 ? out : trimmed(tree)) : undefined, isOutputStep: last, isIterationBoundary: true,
      dryRun: { action: operation },
    });
  };
  return { sb, add, path, done, out };
}

function traversal(problem: ProblemDefinition, tree: Tree, order: "pre" | "in" | "post") {
  const { sb, add, path, done, out } = tracer(problem, tree);
  const dfs = (i: number, from: string) => {
    if (!has(tree, i)) return add(null, "null", `${from} is null, so return to the parent.`, "== null", "if not n");
    const v = tree[i]!;
    path.push(`dfs(${v})`);
    add(i, `Enter ${v}`, `Call dfs(${v}). It goes on the call stack.`, "void dfs", "def dfs");
    const visit = () => {
      out.push(v);
      done.add(i);
      add(i, `Visit ${v}`, `${order}order: record ${v} ${order === "pre" ? "before its children" : order === "in" ? "after the left subtree, before the right" : "after both children"}.`, "res.add", "res.append");
    };
    if (order === "pre") visit();
    add(i, "Go left", `From ${v}, explore the whole left subtree first.`, "dfs(n.left");
    dfs(kid(i, 0), `Left of ${v}`);
    if (order === "in") visit();
    add(i, "Go right", `From ${v}, now explore the right subtree.`, "dfs(n.right");
    dfs(kid(i, 1), `Right of ${v}`);
    if (order === "post") visit();
    path.pop();
    add(i, `Return from ${v}`, `Subtree of ${v} is finished; pop back to its caller.`, "dfs(n.right");
  };
  dfs(0, "Root");
  add(null, "Done", `Result: [${out.join(", ")}]`, "return res", "return res", [], true);
  return sb.build();
}

function invert(problem: ProblemDefinition, tree: Tree) {
  const { sb, add, path, done } = tracer(problem, tree);
  const dfs = (i: number) => {
    if (!has(tree, i)) return;
    path.push(`invert(${tree[i]})`);
    add(i, `Enter ${tree[i]}`, `Swap the two children of ${tree[i]}; their subtrees move with them.`, "invertTree(TreeNode", "def invertTree");
    const left = take(tree, kid(i, 0));
    const right = take(tree, kid(i, 1));
    put(tree, kid(i, 0), right);
    put(tree, kid(i, 1), left);
    add(i, "Swap", `Children of ${tree[i]} are swapped.`, "root.left =", "root.left",
      [0, 1].map((s) => ({ target: "node", key: kid(i, s as 0 | 1), color: "orange" })));
    dfs(kid(i, 0));
    dfs(kid(i, 1));
    done.add(i);
    path.pop();
    add(i, "Return", `${tree[i]} and everything below it is mirrored.`, "return root");
  };
  dfs(0);
  add(null, "Done", "Every node had its children swapped once.", "return root", "return root", [], true);
  return sb.build();
}

function insert(problem: ProblemDefinition, tree: Tree, val: number) {
  const { sb, add, path, done } = tracer(problem, tree);
  let i = 0;
  while (has(tree, i)) {
    const v = tree[i]!;
    path.push(`insert(${v})`);
    const side = val < v ? 0 : 1;
    add(i, `${val} ${side ? "≥" : "<"} ${v}`, `BST rule: ${val} belongs in the ${side ? "right" : "left"} subtree of ${v}.`, "val < root.val");
    i = kid(i, side);
  }
  set(tree, i, val);
  done.add(i);
  add(i, `Create ${val}`, `Found an empty spot, so ${val} becomes a new leaf here.`, "new TreeNode", "TreeNode(val)");
  while (path.length) {
    path.pop();
    add(null, "Link back", "Each caller re-attaches the returned child and returns its own node.", "return root", "return root", [], !path.length);
  }
  return sb.build();
}

function remove(problem: ProblemDefinition, tree: Tree, key: number) {
  const { sb, add, path, done } = tracer(problem, tree);
  const del = (i: number, k: number) => {
    if (!has(tree, i)) return add(null, "Not found", `Reached null: ${k} is not in this subtree.`, "== null", "if not root");
    const v = tree[i]!;
    path.push(`delete(${v}, ${k})`);
    if (k !== v) {
      const side = k < v ? 0 : 1;
      add(i, `Search ${k}`, `${k} ${side ? ">" : "<"} ${v}: go ${side ? "right" : "left"}.`, "key < root.val");
      del(kid(i, side), k);
    } else if (!has(tree, kid(i, 0)) || !has(tree, kid(i, 1))) {
      const side = has(tree, kid(i, 0)) ? 0 : 1;
      const child = tree[kid(i, side)];
      add(i, `Found ${k}`, has(tree, kid(i, side)) ? `${k} has one child, ${child}, which will take its place.` : `${k} is a leaf, so it can simply be removed.`,
        side ? "root.left == null" : "root.right == null", side ? "not root.left" : "not root.right",
        [{ target: "node", key: i, color: "red" }]);
      const subtree = take(tree, kid(i, side));
      tree[i] = null;
      put(tree, i, subtree);
      add(i, `Remove ${k}`, "The parent now links past the deleted node.", side ? "root.left == null" : "root.right == null", side ? "not root.left" : "not root.right");
    } else {
      add(i, `Found ${k}`, `${k} has two children. Replace it with its inorder successor: the smallest value on the right.`, "TreeNode s", "s = root.right");
      let s = kid(i, 1);
      add(s, "Step right", `Start the successor search at ${tree[s]}.`, "TreeNode s", "s = root.right");
      while (has(tree, kid(s, 0))) {
        s = kid(s, 0);
        add(s, "Step left", `${tree[s]} is smaller, keep going left.`, "while (s.left", "while s.left");
      }
      const succ = tree[s]!;
      tree[i] = succ;
      done.add(i);
      add(i, `Copy ${succ}`, `${succ} overwrites ${k}; BST order still holds.`, "root.val = s.val", "root.val = s.val",
        [{ target: "node", key: s, color: "red" }]);
      add(i, `Delete old ${succ}`, `Now remove the duplicate ${succ} from the right subtree.`, "deleteNode(root.right", "deleteNode(root.right");
      del(kid(i, 1), succ);
    }
    path.pop();
  };
  del(0, key);
  add(null, "Done", "Deletion complete and the BST property is preserved.", "return root", "return root", [], true);
  return sb.build();
}

const num = (v: unknown, fallback: number) => (Number.isFinite(Number(v)) && v !== "" && v != null ? Number(v) : fallback);

/** Swaps in the detailed trace for the tree problems that have one. */
export function withTreeTrace(problem: ProblemDefinition | null): ProblemDefinition | null {
  if (!problem || ![94, 144, 145, 226, 701, 450].includes(problem.id)) return problem;
  const simulate = (input: Record<string, unknown>): SimulationStep[] => {
    const given = Array.isArray(input.tree) ? input.tree : (problem.examples[0].input.tree as Tree);
    const tree = [...(given as Tree)];
    const example = problem.examples[0].input;
    if (problem.id === 226) return invert(problem, tree);
    if (problem.id === 701) return insert(problem, tree, num(input.val, num(example.val, 5)));
    if (problem.id === 450) return remove(problem, tree, num(input.key, num(example.key, 3)));
    return traversal(problem, tree, problem.id === 94 ? "in" : problem.id === 144 ? "pre" : "post");
  };
  const [first, ...rest] = problem.approaches;
  return { ...problem, approaches: [{ ...first, simulate }, ...rest] };
}
