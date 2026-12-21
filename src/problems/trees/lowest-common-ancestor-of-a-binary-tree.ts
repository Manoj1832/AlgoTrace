import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }
}`;

const PYTHON = `class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        if not root or root == p or root == q: return root
        left = self.lowestCommonAncestor(root.left, p, q)
        right = self.lowestCommonAncestor(root.right, p, q)
        if left and right: return root
        return left or right`;

export const lcaBinaryTreeProblem: ProblemDefinition = {
  id: 236,
  slug: "lowest-common-ancestor-of-a-binary-tree",
  title: "Lowest Common Ancestor of a Binary Tree",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "Postorder Split-Point DFS",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0236.Lowest%20Common%20Ancestor%20of%20a%20Binary%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/236/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/lowest-common-ancestor-in-binary-tree" },
  ],
  explanation: {
    problem: "Find the lowest (deepest) common ancestor node of two target nodes p and q in a binary tree.",
    intuition: ["If current node is null, p, or q, return it directly.", "Recurse into left and right subtrees.", "If both sides return non-null, current node is the LCA split point; otherwise bubble up whichever side found a target."],
    whyItWorks: "The first node where p and q appear in opposite subtrees (or one is an ancestor of the other) is the exact LCA.",
    commonMistake: ["Continuing recursion after matching p or q misses the case where one target is an ancestor of the other."],
    edgeCases: ["p is an ancestor of q → returns p"],
    followUps: [{ question: "In a BST?", answer: "Exploit ordering in O(h) time and O(1) iterative space (LeetCode 235)." }],
    hints: ["If both left and right recursive calls return non-null, root is the LCA."],
  },
  inputFields: [
    { key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[3,5,1,6,2,0,8,null,null,7,4]" },
    { key: "p", label: "p value", type: "number", placeholder: "5" },
    { key: "q", label: "q value", type: "number", placeholder: "1" },
  ],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "LCA(5,1)=3", inputLabel: "p=5, q=1 → 3", input: { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 1 }, expectedOutput: 3 },
    { name: "LCA(5,4)=5", inputLabel: "p=5, q=4 → 5", input: { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 }, expectedOutput: 5 },
  ],
  approaches: [
    {
      id: "lca-dfs",
      name: "Postorder DFS",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Return non-null on match; split point where both sides hit is LCA."],
      steps: ["Base case: null, p, or q returns self.", "Recurse left and right.", "If both non-null return root, else return non-null child."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "left", "right", "ret"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]) as (number | null)[];
        const p = Number(input.p ?? 5);
        const q = Number(input.q ?? 1);
        const sb = new StepBuilder();

        const lca = (idx: number): number | null => {
          if (idx >= tree.length || tree[idx] === null) return null;
          const val = tree[idx] as number;
          if (val === p || val === q) {
            sb.add({
              operation: `Hit target ${val}`,
              javaLines: [3],
              pythonLines: [3],
              variables: { node: val, p, q },
              dataStructures: { tree },
              highlights: [{ target: "node", key: idx, color: "purple", label: val === p ? "p" : "q" }],
              explanation: `Matched target ${val} — return ${val} upward.`,
              dryRun: { node: val, left: "-", right: "-", ret: val },
            });
            return val;
          }
          const l = lca(2 * idx + 1);
          const r = lca(2 * idx + 2);
          const ret = l !== null && r !== null ? val : l !== null ? l : r;
          if (ret !== null) {
            sb.add({
              operation: l !== null && r !== null ? `LCA = ${val}!` : `Bubble ${ret}`,
              javaLines: [l !== null && r !== null ? 6 : 7],
              pythonLines: [l !== null && r !== null ? 6 : 7],
              variables: { node: val, left: l ?? "null", right: r ?? "null", ret },
              dataStructures: { tree },
              highlights: [{ target: "node", key: idx, color: l !== null && r !== null ? "green" : "blue", label: String(ret) }],
              explanation: l !== null && r !== null ? `Found ${l} on left and ${r} on right → LCA is ${val}!` : `Bubble ${ret} upward from ${val}.`,
              isIterationBoundary: true,
              dryRun: { node: val, left: l ?? "null", right: r ?? "null", ret },
            });
          }
          return ret;
        };

        const ans = lca(0);
        sb.add({ operation: `Return LCA = ${ans}`, javaLines: [6], pythonLines: [6], variables: { result: ans }, dataStructures: { tree }, explanation: `Lowest common ancestor of ${p} and ${q} is ${ans}.`, output: ans, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
