import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode tmp = root.left;
        root.left = invertTree(root.right);
        root.right = invertTree(tmp);
        return root;
    }
}`;

const PYTHON = `class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root: return None
        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root`;

export const invertTreeProblem: ProblemDefinition = {
  id: 226,
  slug: "invert-binary-tree",
  title: "Invert Binary Tree",
  difficulty: "Easy",
  category: "binary-tree-general",
  pattern: "Recursive Child Swap",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/invert-binary-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/invert-binary-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0226.Invert%20Binary%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/226/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/invert-a-binary-tree" },
  ],
  explanation: {
    problem: "Mirror a binary tree by swapping the left and right subtrees of every node.",
    intuition: ["At each node, swap its left and right children.", "Recursively invert both subtrees.", "Base case: null returns null."],
    whyItWorks: "Swapping children at every node mirrors the entire tree structure.",
    commonMistake: ["Overwriting root.left before saving it in tmp loses the original left subtree."],
    edgeCases: ["Empty tree → []"],
    followUps: [{ question: "Iterative option?", answer: "BFS queue or DFS stack swapping children of each popped node." }],
    hints: ["Swap root.left and root.right recursively."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[4,2,7,1,3,6,9]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Standard", inputLabel: "[4,2,7,1,3,6,9]", input: { tree: [4, 2, 7, 1, 3, 6, 9] }, expectedOutput: [4, 7, 2, 9, 6, 3, 1] },
  ],
  approaches: [
    {
      id: "recursive-swap",
      name: "Recursive Swap",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Swap left and right pointers at every node."],
      steps: ["If null, return null.", "Swap left/right.", "Recurse on both children."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "swap"],
      simulate: (input) => {
        const tree = [...((Array.isArray(input.tree) ? input.tree : [4, 2, 7, 1, 3, 6, 9]) as (number | null)[])];
        const sb = new StepBuilder();

        // Swap entire left and right subtrees recursively
        const swapNodes = (l: number, r: number) => {
          const hasL = l < tree.length;
          const hasR = r < tree.length;
          if (!hasL && !hasR) return;
          while (tree.length <= r) tree.push(null);
          const tmp = tree[l];
          tree[l] = tree[r];
          tree[r] = tmp;
          swapNodes(2 * l + 1, 2 * r + 1);
          swapNodes(2 * l + 2, 2 * r + 2);
        };

        const invertAt = (idx: number) => {
          const l = 2 * idx + 1, r = 2 * idx + 2;
          if (idx >= tree.length || tree[idx] === null) return;
          if (l < tree.length || r < tree.length) {
            swapNodes(l, r);
            sb.add({
              operation: `Swap subtrees of ${tree[idx]}`,
              javaLines: [4, 5, 6],
              pythonLines: [4],
              variables: { node: tree[idx], left: tree[l] ?? "null", right: tree[r] ?? "null" },
              dataStructures: { tree: [...tree] },
              highlights: [{ target: "node", key: idx, color: "orange", label: "swap" }],
              explanation: `Swapped left/right subtrees of node ${tree[idx]}.`,
              isIterationBoundary: true,
              dryRun: { node: tree[idx] as number, swap: `${tree[l] ?? "null"} ↔ ${tree[r] ?? "null"}` },
            });
            invertAt(l);
            invertAt(r);
          }
        };

        invertAt(0);
        // Trim trailing nulls
        while (tree.length > 0 && tree[tree.length - 1] === null) tree.pop();
        sb.add({ operation: "Return inverted tree", javaLines: [7], pythonLines: [5], variables: { result: tree }, dataStructures: { tree: [...tree] }, explanation: `Inverted tree: ${JSON.stringify(tree)}.`, output: tree, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
