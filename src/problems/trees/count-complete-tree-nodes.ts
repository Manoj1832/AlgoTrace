import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int countNodes(TreeNode root) {
        if (root == null) return 0;
        int lh = 0, rh = 0;
        for (TreeNode l = root; l != null; l = l.left) lh++;
        for (TreeNode r = root; r != null; r = r.right) rh++;
        if (lh == rh) return (1 << lh) - 1;
        return 1 + countNodes(root.left) + countNodes(root.right);
    }
}`;

const PYTHON = `class Solution:
    def countNodes(self, root: Optional[TreeNode]) -> int:
        if not root: return 0
        lh = rh = 0
        l = r = root
        while l: lh += 1; l = l.left
        while r: rh += 1; r = r.right
        if lh == rh: return (1 << lh) - 1
        return 1 + self.countNodes(root.left) + self.countNodes(root.right)`;

export const countCompleteNodesProblem: ProblemDefinition = {
  id: 222,
  slug: "count-complete-tree-nodes",
  title: "Count Complete Tree Nodes",
  difficulty: "Easy",
  category: "binary-tree-general",
  pattern: "Perfect Subtree Shortcut",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/count-complete-tree-nodes/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/count-complete-tree-nodes/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0222.Count%20Complete%20Tree%20Nodes" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/222/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/count-complete-tree-nodes" },
  ],
  explanation: {
    problem: "Count the nodes in a complete binary tree in faster than O(n) time.",
    intuition: ["Measure leftmost height lh and rightmost height rh.", "If lh == rh, the subtree is perfect with exactly 2^lh - 1 nodes (skip visiting its interior).", "Otherwise recurse: 1 + count(left) + count(right)."],
    whyItWorks: "In any complete binary tree, at least one of the two children is always a perfect tree, yielding O(log² n).",
    commonMistake: ["Always visiting all n nodes gives O(n) instead of O(log² n)."],
    edgeCases: ["Empty tree → 0"],
    followUps: [{ question: "Time complexity?", answer: "O((log n)²)." }],
    hints: ["Compare left height and right height; if equal, return (1 << lh) - 1."],
  },
  inputFields: [{ key: "tree", label: "tree (complete JSON)", type: "tree", placeholder: "[1,2,3,4,5,6]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "6 Nodes", inputLabel: "[1,2,3,4,5,6]", input: { tree: [1, 2, 3, 4, 5, 6] }, expectedOutput: 6 },
    { name: "Empty", inputLabel: "[]", input: { tree: [] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "perfect-shortcut",
      name: "O(log² n) Heights",
      isOptimal: true,
      timeComplexity: "O(log² n)",
      spaceComplexity: "O(log n)",
      intuition: ["Skip entire perfect subtrees via (1 << h) - 1."],
      steps: ["Compute lh and rh.", "If equal, return 2^lh - 1.", "Else return 1 + left + right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "lh", "rh", "count"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [1, 2, 3, 4, 5, 6]) as (number | null)[];
        const sb = new StepBuilder();
        const hasVal = (i: number) => i < tree.length && tree[i] !== null;

        const count = (idx: number): number => {
          if (!hasVal(idx)) return 0;
          let lh = 0, rh = 0, l = idx, r = idx;
          while (hasVal(l)) { lh++; l = 2 * l + 1; }
          while (hasVal(r)) { rh++; r = 2 * r + 2; }
          const perfect = lh === rh;
          const res = perfect ? (1 << lh) - 1 : 1 + count(2 * idx + 1) + count(2 * idx + 2);
          sb.add({
            operation: perfect ? `Perfect subtree (${res})` : `Node ${tree[idx]} → ${res}`,
            javaLines: perfect ? [7] : [8],
            pythonLines: perfect ? [8] : [9],
            variables: { node: tree[idx], lh, rh, count: res },
            dataStructures: { tree },
            highlights: [{ target: "node", key: idx, color: perfect ? "green" : "blue", label: String(res) }],
            explanation: perfect ? `lh==rh==${lh}: perfect subtree has 2^${lh}-1 = ${res} nodes.` : `lh=${lh} != rh=${rh}: sum 1 + left + right = ${res}.`,
            isIterationBoundary: true,
            dryRun: { node: tree[idx] as number, lh, rh, count: res },
          });
          return res;
        };

        const total = count(0);
        sb.add({ operation: `Return ${total}`, javaLines: [8], pythonLines: [9], variables: { result: total }, dataStructures: { tree }, explanation: `Total node count is ${total}.`, output: total, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
