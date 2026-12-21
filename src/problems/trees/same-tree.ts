import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null || p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`;

const PYTHON = `class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p and not q: return True
        if not p or not q or p.val != q.val: return False
        return self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)`;

export const sameTreeProblem: ProblemDefinition = {
  id: 100,
  slug: "same-tree",
  title: "Same Tree",
  difficulty: "Easy",
  category: "binary-tree-general",
  pattern: "Paired Structural DFS",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/same-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/same-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0100.Same%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/100/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/same-binary-tree" },
  ],
  explanation: {
    problem: "Return true if two binary trees have identical structure and identical node values.",
    intuition: ["Walk both trees together in lockstep.", "Both null → true; one null or values differ → false.", "Both left and right subtrees must match."],
    whyItWorks: "Checking shape and value simultaneously catches every structural or numeric mismatch.",
    commonMistake: ["Forgetting the one-null check before accessing p.val / q.val."],
    edgeCases: ["Two empty trees → true"],
    followUps: [{ question: "Iterative option?", answer: "Push (p, q) pairs onto a queue or stack." }],
    hints: ["Compare p and q recursively in lockstep."],
  },
  inputFields: [
    { key: "p", label: "p (level-order JSON)", type: "tree", placeholder: "[1,2,3]" },
    { key: "q", label: "q (level-order JSON)", type: "tree", placeholder: "[1,2,3]" },
  ],
  validateInput: (input) => (Array.isArray(input.p) && Array.isArray(input.q) ? null : "Provide tree arrays p and q."),
  examples: [
    { name: "Identical", inputLabel: "p=[1,2,3], q=[1,2,3]", input: { p: [1, 2, 3], q: [1, 2, 3] }, expectedOutput: true },
    { name: "Diff Shape", inputLabel: "p=[1,2], q=[1,null,2]", input: { p: [1, 2], q: [1, null, 2] }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "paired-dfs",
      name: "Paired DFS",
      isOptimal: true,
      timeComplexity: "O(min(n, m))",
      spaceComplexity: "O(h)",
      intuition: ["Recurse on (p.left, q.left) and (p.right, q.right)."],
      steps: ["If both null → true.", "If one null or val mismatch → false.", "Recurse both children."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["idx", "p", "q", "match"],
      simulate: (input) => {
        const p = (Array.isArray(input.p) ? input.p : [1, 2, 3]) as (number | null)[];
        const q = (Array.isArray(input.q) ? input.q : [1, 2, 3]) as (number | null)[];
        const sb = new StepBuilder();

        const dfs = (idx: number): boolean => {
          const pv = idx < p.length ? p[idx] : null;
          const qv = idx < q.length ? q[idx] : null;
          if (pv === null && qv === null) return true;
          const ok = pv !== null && qv !== null && pv === qv;
          sb.add({
            operation: ok ? `Match ${pv} == ${qv}` : `Mismatch ${pv} vs ${qv}`,
            javaLines: ok ? [5] : [4],
            pythonLines: ok ? [5] : [4],
            variables: { idx, pVal: pv ?? "null", qVal: qv ?? "null", match: ok },
            dataStructures: { tree: p },
            highlights: idx < p.length && p[idx] !== null ? [{ target: "node", key: idx, color: ok ? "green" : "red", label: ok ? "ok" : "≠" }] : [],
            explanation: ok ? `Node #${idx}: both are ${pv}.` : `Mismatch at node #${idx}: p=${pv}, q=${qv}.`,
            isIterationBoundary: true,
            dryRun: { idx, p: String(pv), q: String(qv), match: ok ? "true" : "false" },
          });
          if (!ok) return false;
          return dfs(2 * idx + 1) && dfs(2 * idx + 2);
        };

        const result = dfs(0);
        sb.add({ operation: `Return ${result}`, javaLines: [5], pythonLines: [5], variables: { result }, dataStructures: { tree: p }, explanation: result ? "Both trees are identical." : "Trees differ.", output: result, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
