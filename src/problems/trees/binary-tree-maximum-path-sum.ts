import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private int best = Integer.MIN_VALUE;
    public int maxPathSum(TreeNode root) {
        gain(root);
        return best;
    }
    private int gain(TreeNode node) {
        if (node == null) return 0;
        int l = Math.max(0, gain(node.left));
        int r = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + l + r);
        return node.val + Math.max(l, r);
    }
}`;

const PYTHON = `class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        best = float("-inf")
        def gain(node) -> int:
            nonlocal best
            if not node: return 0
            l = max(0, gain(node.left))
            r = max(0, gain(node.right))
            best = max(best, node.val + l + r)
            return node.val + max(l, r)
        gain(root)
        return best`;

export const maxPathSumProblem: ProblemDefinition = {
  id: 124,
  slug: "binary-tree-maximum-path-sum",
  title: "Binary Tree Maximum Path Sum",
  difficulty: "Hard",
  category: "binary-tree-general",
  pattern: "Postorder Split vs Return Gain",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0124.Binary%20Tree%20Maximum%20Path%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/124/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/binary-tree-maximum-path-sum" },
  ],
  explanation: {
    problem: "Return the maximum sum of any non-empty path between any two nodes in a binary tree.",
    intuition: ["At each node, clamp negative child gains to 0.", "Candidate path THROUGH node uses both sides: node.val + l + r (updates global best).", "Return only ONE side upward to parent: node.val + max(l, r)."],
    whyItWorks: "A path cannot fork twice; updating best with the arch and returning one branch handles every possible path cleanly.",
    commonMistake: ["Initializing best = 0 fails when all node values are negative."],
    edgeCases: ["All negative tree [-3] → -3"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(h) stack." }],
    hints: ["Update best with val + l + r, return val + max(l, r)."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[-10,9,20,null,null,15,7]" }],
  validateInput: (input) => (Array.isArray(input.tree) && input.tree.length > 0 ? null : "Provide a non-empty tree."),
  examples: [
    { name: "Max 42", inputLabel: "[-10,9,20,null,null,15,7]", input: { tree: [-10, 9, 20, null, null, 15, 7] }, expectedOutput: 42 },
    { name: "All Neg", inputLabel: "[-3]", input: { tree: [-3] }, expectedOutput: -3 },
  ],
  approaches: [
    {
      id: "postorder-gain",
      name: "Postorder Gain DFS",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Update global arch best, return single-branch gain."],
      steps: ["l = max(0, gain(left)), r = max(0, gain(right)).", "best = max(best, val + l + r).", "Return val + max(l, r)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "l", "r", "arch", "best"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [-10, 9, 20, null, null, 15, 7]) as (number | null)[];
        const sb = new StepBuilder();
        let best = -Infinity;

        const gain = (idx: number): number => {
          if (idx >= tree.length || tree[idx] === null) return 0;
          const val = tree[idx] as number;
          const l = Math.max(0, gain(2 * idx + 1));
          const r = Math.max(0, gain(2 * idx + 2));
          const arch = val + l + r;
          best = Math.max(best, arch);
          const ret = val + Math.max(l, r);
          sb.add({
            operation: `Node ${val}: arch=${arch}, ret=${ret}`,
            javaLines: [11, 12],
            pythonLines: [9, 10],
            variables: { node: val, l, r, arch, best, ret },
            dataStructures: { tree },
            highlights: [{ target: "node", key: idx, color: arch === best ? "green" : "blue", label: String(ret) }],
            explanation: `Arch through ${val} = ${arch} (best=${best}). Return one-sided gain ${ret}.`,
            isIterationBoundary: true,
            dryRun: { node: val, l, r, arch, best },
          });
          return ret;
        };

        gain(0);
        sb.add({ operation: `Return best = ${best}`, javaLines: [5], pythonLines: [12], variables: { result: best }, dataStructures: { tree }, explanation: `Maximum path sum is ${best}.`, output: best, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
