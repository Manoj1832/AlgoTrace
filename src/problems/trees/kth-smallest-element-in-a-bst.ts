import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private int count = 0, ans = 0;
    public int kthSmallest(TreeNode root, int k) {
        inorder(root, k);
        return ans;
    }
    private void inorder(TreeNode node, int k) {
        if (node == null || count >= k) return;
        inorder(node.left, k);
        if (++count == k) { ans = node.val; return; }
        inorder(node.right, k);
    }
}`;

const PYTHON = `class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        count, ans = 0, 0
        def inorder(node):
            nonlocal count, ans
            if not node or count >= k: return
            inorder(node.left)
            count += 1
            if count == k: ans = node.val; return
            inorder(node.right)
        inorder(root)
        return ans`;

export const kthSmallestBstProblem: ProblemDefinition = {
  id: 230,
  slug: "kth-smallest-element-in-a-bst",
  title: "Kth Smallest Element in a BST",
  difficulty: "Medium",
  category: "binary-search-tree",
  pattern: "Inorder Early-Stop Counter",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0230.Kth%20Smallest%20Element%20in%20a%20BST" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/230/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/kth-smallest-integer-in-bst" },
  ],
  explanation: {
    problem: "Return the kth smallest (1-indexed) value in a Binary Search Tree.",
    intuition: ["Inorder traversal yields BST values in ascending order.", "Increment count on each visited node.", "Stop immediately when count == k."],
    whyItWorks: "The kth node visited in inorder traversal is guaranteed to be the kth smallest.",
    commonMistake: ["Continuing to traverse the rest of the tree wastes work after finding the answer."],
    edgeCases: ["k = 1 returns the leftmost node"],
    followUps: [{ question: "Frequent inserts/deletes with kth queries?", answer: "Augment each node with its subtree size for O(h) queries." }],
    hints: ["Count nodes during inorder traversal and stop at k."],
  },
  inputFields: [
    { key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[3,1,4,null,2]" },
    { key: "k", label: "k", type: "number", placeholder: "1" },
  ],
  validateInput: (input) => (Array.isArray(input.tree) && Number(input.k) >= 1 ? null : "Provide BST and k >= 1."),
  examples: [
    { name: "k = 1", inputLabel: "[3,1,4,null,2], k=1", input: { tree: [3, 1, 4, null, 2], k: 1 }, expectedOutput: 1 },
    { name: "k = 3", inputLabel: "[5,3,6,2,4,null,null,1], k=3", input: { tree: [5, 3, 6, 2, 4, null, null, 1], k: 3 }, expectedOutput: 3 },
  ],
  approaches: [
    {
      id: "inorder-k",
      name: "Inorder Early Stop",
      isOptimal: true,
      timeComplexity: "O(h + k)",
      spaceComplexity: "O(h)",
      intuition: ["Count inorder visits and stop at k."],
      steps: ["Recurse left.", "Increment count; if count == k record ans and stop.", "Recurse right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "rank", "k"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [3, 1, 4, null, 2]) as (number | null)[];
        const k = Number(input.k ?? 1);
        const sb = new StepBuilder();
        let count = 0;
        let ans = 0;

        const dfs = (idx: number) => {
          if (idx >= tree.length || tree[idx] === null || count >= k) return;
          dfs(2 * idx + 1);
          if (count >= k) return;
          const val = tree[idx] as number;
          count++;
          if (count === k) ans = val;
          sb.add({
            operation: count === k ? `Found rank ${k}: ${val}` : `Visit ${val} (rank ${count})`,
            javaLines: [10],
            pythonLines: [8, 9],
            variables: { val, rank: count, k },
            dataStructures: { tree },
            highlights: [{ target: "node", key: idx, color: count === k ? "green" : "blue", label: `#${count}` }],
            explanation: count === k ? `Reached rank k=${k} at node ${val} — stop!` : `Visited ${val} (rank ${count} of ${k}).`,
            isIterationBoundary: true,
            dryRun: { node: val, rank: count, k },
          });
          if (count < k) dfs(2 * idx + 2);
        };

        dfs(0);
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [5],
          pythonLines: [12],
          variables: { result: ans },
          dataStructures: { tree },
          explanation: `The ${k}th smallest element is ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
