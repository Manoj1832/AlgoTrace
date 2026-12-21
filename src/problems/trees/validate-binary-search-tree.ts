import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isValidBST(TreeNode root) {
        return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }
    private boolean valid(TreeNode node, long lo, long hi) {
        if (node == null) return true;
        if (node.val <= lo || node.val >= hi) return false;
        return valid(node.left, lo, node.val) && valid(node.right, node.val, hi);
    }
}`;

const PYTHON = `class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(node, lo, hi):
            if not node: return True
            if not (lo < node.val < hi): return False
            return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)
        return valid(root, float("-inf"), float("inf"))`;

export const validateBstProblem: ProblemDefinition = {
  id: 98,
  slug: "validate-binary-search-tree",
  title: "Validate Binary Search Tree",
  difficulty: "Medium",
  category: "binary-search-tree",
  pattern: "Inherited Range Bounds DFS",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/validate-binary-search-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/validate-binary-search-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0098.Validate%20Binary%20Search%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/98/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/valid-binary-search-tree" },
  ],
  explanation: {
    problem: "Determine whether a binary tree is a valid BST (every node strictly inside its inherited (lo, hi) bounds).",
    intuition: ["Pass strict open bounds (lo, hi) down from parent to children.", "Left child tightens hi = node.val; right child tightens lo = node.val.", "Any node outside (lo, hi) immediately fails."],
    whyItWorks: "Inherited bounds catch ancestor violations, not just local parent-child mistakes.",
    commonMistake: ["Only comparing node.left.val < node.val < node.right.val misses deeper subtree violations."],
    edgeCases: ["Node values at INT_MIN/INT_MAX require 64-bit long sentinels in Java"],
    followUps: [{ question: "Alternative method?", answer: "Check that inorder traversal is strictly increasing." }],
    hints: ["Check strict bounds lo < node.val < hi at every node."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[2,1,3]" }],
  validateInput: (input) => (Array.isArray(input.tree) && input.tree.length > 0 ? null : "Provide a binary tree array."),
  examples: [
    { name: "Valid", inputLabel: "[2,1,3]", input: { tree: [2, 1, 3] }, expectedOutput: true },
    { name: "Invalid", inputLabel: "[5,1,4,null,null,3,6]", input: { tree: [5, 1, 4, null, null, 3, 6] }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "range-bounds",
      name: "Range Bounds DFS",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Propagate strict (lo, hi) interval bounds downward."],
      steps: ["Start with (-∞, +∞).", "Check lo < val < hi.", "Recurse left with (lo, val) and right with (val, hi)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "bounds", "valid"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [2, 1, 3]) as (number | null)[];
        const sb = new StepBuilder();
        let failed = false;

        const dfs = (idx: number, lo: number, hi: number): boolean => {
          if (idx >= tree.length || tree[idx] === null) return true;
          const val = tree[idx] as number;
          const bStr = `(${lo === -Infinity ? "-∞" : lo}, ${hi === Infinity ? "∞" : hi})`;
          const ok = val > lo && val < hi;
          sb.add({
            operation: ok ? `${val} ∈ ${bStr}` : `${val} ∉ ${bStr}`,
            javaLines: ok ? [7] : [7],
            pythonLines: ok ? [5] : [5],
            variables: { val, lo: lo === -Infinity ? "-∞" : lo, hi: hi === Infinity ? "∞" : hi, ok },
            dataStructures: { tree },
            highlights: [{ target: "node", key: idx, color: ok ? "green" : "red", label: ok ? "ok" : "fail" }],
            explanation: ok ? `${val} satisfies strict bounds ${bStr}.` : `Violation! ${val} is outside ${bStr}.`,
            isIterationBoundary: true,
            dryRun: { node: val, bounds: bStr, valid: ok ? "true" : "false" },
          });
          if (!ok) { failed = true; return false; }
          return dfs(2 * idx + 1, lo, val) && dfs(2 * idx + 2, val, hi);
        };

        const result = dfs(0, -Infinity, Infinity) && !failed;
        sb.add({
          operation: `Return ${result}`,
          javaLines: [3],
          pythonLines: [7],
          variables: { result },
          dataStructures: { tree },
          explanation: result ? "All nodes satisfy BST bounds — return true." : "BST property violated — return false.",
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
