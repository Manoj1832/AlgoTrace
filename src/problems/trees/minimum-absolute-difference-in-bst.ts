import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private Integer prev = null;
    private int best = Integer.MAX_VALUE;
    public int getMinimumDifference(TreeNode root) {
        inorder(root);
        return best;
    }
    private void inorder(TreeNode node) {
        if (node == null) return;
        inorder(node.left);
        if (prev != null) best = Math.min(best, node.val - prev);
        prev = node.val;
        inorder(node.right);
    }
}`;

const PYTHON = `class Solution:
    def getMinimumDifference(self, root: Optional[TreeNode]) -> int:
        prev, best = None, float("inf")
        def inorder(node):
            nonlocal prev, best
            if not node: return
            inorder(node.left)
            if prev is not None: best = min(best, node.val - prev)
            prev = node.val
            inorder(node.right)
        inorder(root)
        return best`;

export const minDiffBstProblem: ProblemDefinition = {
  id: 530,
  slug: "minimum-absolute-difference-in-bst",
  title: "Minimum Absolute Difference in BST",
  difficulty: "Easy",
  category: "binary-search-tree",
  pattern: "Inorder Sorted Sweep",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/minimum-absolute-difference-in-bst/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-absolute-difference-in-bst/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0500-0599/0530.Minimum%20Absolute%20Difference%20in%20BST" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/530/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-absolute-difference-in-bst" },
  ],
  explanation: {
    problem: "Return the minimum absolute difference between any two distinct node values in a BST.",
    intuition: ["Inorder traversal of a BST visits values in sorted ascending order.", "The smallest gap must occur between two consecutive inorder values.", "Track prev and update best = min(best, node.val - prev)."],
    whyItWorks: "In any sorted sequence, adjacent pairs always contain the minimum difference.",
    commonMistake: ["Comparing only parent-child pairs misses closer values across subtrees."],
    edgeCases: ["Minimum gap spans root and rightmost node of left subtree"],
    followUps: [{ question: "Does it work with duplicate values?", answer: "Yes, gap becomes 0." }],
    hints: ["Traverse BST inorder and compare consecutive visited values."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[4,2,6,1,3]" }],
  validateInput: (input) => (Array.isArray(input.tree) && input.tree.length > 0 ? null : "Provide a BST level-order array."),
  examples: [
    { name: "Min = 1", inputLabel: "[4,2,6,1,3]", input: { tree: [4, 2, 6, 1, 3] }, expectedOutput: 1 },
    { name: "Cross Subtree", inputLabel: "[1,0,48,null,null,12,49]", input: { tree: [1, 0, 48, null, null, 12, 49] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "inorder",
      name: "Inorder Traversal",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Compare each node with its inorder predecessor prev."],
      steps: ["Recurse left.", "If prev != null, best = min(best, val - prev).", "Update prev = val.", "Recurse right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "prev", "gap", "best"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [4, 2, 6, 1, 3]) as (number | null)[];
        const sb = new StepBuilder();
        let prev: number | null = null;
        let best = Infinity;
        const visited: number[] = [];

        const dfs = (idx: number) => {
          if (idx >= tree.length || tree[idx] === null) return;
          dfs(2 * idx + 1);
          const val = tree[idx] as number;
          const gap = prev !== null ? val - prev : null;
          if (gap !== null) best = Math.min(best, gap);
          visited.push(val);
          sb.add({
            operation: gap !== null ? `Visit ${val} (gap=${gap})` : `Visit ${val} (first)`,
            javaLines: gap !== null ? [11, 12] : [12],
            pythonLines: gap !== null ? [8, 9] : [9],
            variables: { val, prev: prev ?? "-", gap: gap ?? "-", best: best === Infinity ? "∞" : best },
            dataStructures: { tree, ans: [...visited] },
            highlights: [{ target: "node", key: idx, color: "blue", label: String(val) }],
            explanation: gap !== null ? `Inorder ${val} - ${prev} = ${gap}. best = ${best}.` : `First inorder node is ${val}. Set prev = ${val}.`,
            isIterationBoundary: true,
            dryRun: { node: val, prev: prev ?? "-", gap: gap ?? "-", best: best === Infinity ? "∞" : best },
          });
          prev = val;
          dfs(2 * idx + 2);
        };

        dfs(0);
        sb.add({
          operation: `Return best = ${best}`,
          javaLines: [6],
          pythonLines: [12],
          variables: { result: best },
          dataStructures: { tree },
          explanation: `Minimum absolute difference is ${best}.`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
