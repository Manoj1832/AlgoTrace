import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int sumNumbers(TreeNode root) {
        return dfs(root, 0);
    }
    private int dfs(TreeNode node, int cur) {
        if (node == null) return 0;
        cur = cur * 10 + node.val;
        if (node.left == null && node.right == null) return cur;
        return dfs(node.left, cur) + dfs(node.right, cur);
    }
}`;

const PYTHON = `class Solution:
    def sumNumbers(self, root: Optional[TreeNode]) -> int:
        def dfs(node, cur):
            if not node: return 0
            cur = cur * 10 + node.val
            if not node.left and not node.right: return cur
            return dfs(node.left, cur) + dfs(node.right, cur)
        return dfs(root, 0)`;

export const sumRootToLeafProblem: ProblemDefinition = {
  id: 129,
  slug: "sum-root-to-leaf-numbers",
  title: "Sum Root to Leaf Numbers",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "Accumulated Number DFS",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/sum-root-to-leaf-numbers/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/sum-root-to-leaf-numbers/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0129.Sum%20Root%20to%20Leaf%20Numbers" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/129/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/sum-root-to-leaf-numbers" },
  ],
  explanation: {
    problem: "Each root-to-leaf path forms a base-10 integer. Return the total sum of all root-to-leaf numbers.",
    intuition: ["Pass cur = cur * 10 + node.val down to children.", "At each leaf, return the completed integer cur.", "Sum results from left and right subtrees."],
    whyItWorks: "Multiplying by 10 shifts digits left cleanly without string conversion.",
    commonMistake: ["Summing at internal nodes double-counts prefixes."],
    edgeCases: ["Single node tree returns root.val"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(h) recursion stack." }],
    hints: ["Build cur = cur * 10 + node.val and return cur at leaves."],
  },
  inputFields: [{ key: "tree", label: "tree (digits JSON)", type: "tree", placeholder: "[4,9,0,5,1]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "1026", inputLabel: "[4,9,0,5,1]", input: { tree: [4, 9, 0, 5, 1] }, expectedOutput: 1026 },
    { name: "25", inputLabel: "[1,2,3]", input: { tree: [1, 2, 3] }, expectedOutput: 25 },
  ],
  approaches: [
    {
      id: "dfs-num",
      name: "DFS Digit Accumulator",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Shift digits left with cur * 10 + val, emit at leaves."],
      steps: ["cur = cur * 10 + val.", "Return cur at leaves.", "Return left + right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "cur", "leaf?"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [4, 9, 0, 5, 1]) as (number | null)[];
        const sb = new StepBuilder();
        const hasVal = (i: number) => i < tree.length && tree[i] !== null;

        const dfs = (idx: number, cur: number): number => {
          if (!hasVal(idx)) return 0;
          const val = tree[idx] as number;
          const next = cur * 10 + val;
          const isLeaf = !hasVal(2 * idx + 1) && !hasVal(2 * idx + 2);
          sb.add({
            operation: isLeaf ? `Leaf number = ${next}` : `Path → ${next}`,
            javaLines: isLeaf ? [8] : [7],
            pythonLines: isLeaf ? [6] : [5],
            variables: { node: val, cur: next, isLeaf },
            dataStructures: { tree },
            highlights: [{ target: "node", key: idx, color: isLeaf ? "green" : "blue", label: String(next) }],
            explanation: isLeaf ? `Reached leaf: formed number ${next}.` : `Extended path value to ${next}.`,
            isIterationBoundary: true,
            dryRun: { node: val, cur: next, "leaf?": isLeaf ? "YES" : "no" },
          });
          if (isLeaf) return next;
          return dfs(2 * idx + 1, next) + dfs(2 * idx + 2, next);
        };

        const total = dfs(0, 0);
        sb.add({ operation: `Return sum = ${total}`, javaLines: [3], pythonLines: [8], variables: { result: total }, dataStructures: { tree }, explanation: `Sum of all root-to-leaf numbers is ${total}.`, output: total, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
