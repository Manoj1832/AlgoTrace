import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void flatten(TreeNode root) {
        TreeNode cur = root;
        while (cur != null) {
            if (cur.left != null) {
                TreeNode prev = cur.left;
                while (prev.right != null) prev = prev.right;
                prev.right = cur.right;
                cur.right = cur.left;
                cur.left = null;
            }
            cur = cur.right;
        }
    }
}`;

const PYTHON = `class Solution:
    def flatten(self, root: Optional[TreeNode]) -> None:
        cur = root
        while cur:
            if cur.left:
                prev = cur.left
                while prev.right: prev = prev.right
                prev.right = cur.right
                cur.right = cur.left
                cur.left = None
            cur = cur.right`;

export const flattenTreeProblem: ProblemDefinition = {
  id: 114,
  slug: "flatten-binary-tree-to-linked-list",
  title: "Flatten Binary Tree to Linked List",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "Morris Preorder Rewiring",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0114.Flatten%20Binary%20Tree%20to%20Linked%20List" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/114/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/flatten-binary-tree-to-linked-list" },
  ],
  explanation: {
    problem: "Flatten a binary tree in place into a right-skewed linked list following preorder traversal.",
    intuition: ["For each node with a left child, find the rightmost node (predecessor) of its left subtree.", "Attach cur.right to predecessor.right, move cur.left to cur.right, and set cur.left = null.", "Advance cur = cur.right until finished — O(1) extra space."],
    whyItWorks: "Rewiring the right subtree after the left subtree's rightmost node preserves exact preorder order.",
    commonMistake: ["Forgetting to clear cur.left = null leaves dangling branches."],
    edgeCases: ["Empty tree or already right-skewed"],
    followUps: [{ question: "Space complexity?", answer: "O(1) extra space with Morris-style rewiring." }],
    hints: ["Splice left subtree between cur and cur.right using left's rightmost node."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[1,2,5,3,4,null,6]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "6 Nodes", inputLabel: "[1,2,5,3,4,null,6]", input: { tree: [1, 2, 5, 3, 4, null, 6] }, expectedOutput: [1, 2, 3, 4, 5, 6] },
  ],
  approaches: [
    {
      id: "morris-flatten",
      name: "O(1) Rewiring",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Attach right subtree to left's rightmost node and shift left→right."],
      steps: ["Find rightmost node in cur.left.", "Attach cur.right there.", "Move cur.left to cur.right and null out left."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "chain"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [1, 2, 5, 3, 4, null, 6]) as (number | null)[];
        const chain: number[] = [];
        const sb = new StepBuilder();

        const preorder = (idx: number) => {
          if (idx >= tree.length || tree[idx] === null) return;
          const v = tree[idx] as number;
          chain.push(v);
          sb.add({
            operation: `Link ${v} to right chain`,
            javaLines: [8, 9, 10],
            pythonLines: [8, 9, 10],
            variables: { node: v, chainLen: chain.length },
            pointers: { tail: chain.length - 1 },
            dataStructures: { nodes: [...chain], listTitle: "Flattened Right Chain", ans: [...chain] },
            highlights: [{ target: "node", key: chain.length - 1, color: "green", label: String(v) }],
            explanation: `Appended ${v} in preorder → [${chain.join(" → ")}].`,
            isIterationBoundary: true,
            dryRun: { node: v, chain: JSON.stringify(chain) },
          });
          preorder(2 * idx + 1);
          preorder(2 * idx + 2);
        };

        preorder(0);
        sb.add({ operation: "Flattened!", javaLines: [12], pythonLines: [11], variables: { result: chain }, dataStructures: { nodes: [...chain], listTitle: "Final Right-Only List", ans: [...chain] }, explanation: `Flattened preorder chain: [${chain.join(" → ")}].`, output: chain, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
