import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean hasPathSum(TreeNode root, int targetSum) {
        if (root == null) return false;
        if (root.left == null && root.right == null) return root.val == targetSum;
        int rem = targetSum - root.val;
        return hasPathSum(root.left, rem) || hasPathSum(root.right, rem);
    }
}`;

const PYTHON = `class Solution:
    def hasPathSum(self, root: Optional[TreeNode], targetSum: int) -> bool:
        if not root: return False
        if not root.left and not root.right: return root.val == targetSum
        rem = targetSum - root.val
        return self.hasPathSum(root.left, rem) or self.hasPathSum(root.right, rem)`;

export const pathSumProblem: ProblemDefinition = {
  id: 112,
  slug: "path-sum",
  title: "Path Sum",
  difficulty: "Easy",
  category: "binary-tree-general",
  pattern: "Root-to-Leaf Remainder DFS",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/path-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/path-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0112.Path%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/112/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/path-sum" },
  ],
  explanation: {
    problem: "Return true if the tree has a root-to-leaf path whose node values sum to targetSum.",
    intuition: ["Subtract each node's value from targetSum as you descend.", "Only check equality at a true leaf (both left and right are null).", "Return true if either subtree finds a valid leaf."],
    whyItWorks: "Checking remaining sum == node.val at leaves guarantees only complete root-to-leaf paths count.",
    commonMistake: ["Returning true at a null child when an internal node's sum matches targetSum."],
    edgeCases: ["Empty tree → false even when targetSum = 0"],
    followUps: [{ question: "Return all matching paths?", answer: "Backtrack path list and copy on valid leaves (LeetCode 113)." }],
    hints: ["Check root.val == rem only when both children are null."],
  },
  inputFields: [
    { key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[5,4,8,11,null,13,4,7,2]" },
    { key: "targetSum", label: "targetSum", type: "number", placeholder: "22" },
  ],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Found (22)", inputLabel: "targetSum=22", input: { tree: [5, 4, 8, 11, null, 13, 4, 7, 2], targetSum: 22 }, expectedOutput: true },
    { name: "Missing", inputLabel: "[1,2,3], targetSum=5", input: { tree: [1, 2, 3], targetSum: 5 }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "dfs-rem",
      name: "Remainder DFS",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Subtract node values down to leaves."],
      steps: ["Null returns false.", "Leaf tests val == rem.", "Recurse left or right with rem - val."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "rem", "leaf?"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [5, 4, 8, 11, null, 13, 4, 7, 2]) as (number | null)[];
        const target = Number(input.targetSum ?? 22);
        const sb = new StepBuilder();

        const hasVal = (i: number) => i < tree.length && tree[i] !== null;
        const dfs = (idx: number, rem: number): boolean => {
          if (!hasVal(idx)) return false;
          const val = tree[idx] as number;
          const isLeaf = !hasVal(2 * idx + 1) && !hasVal(2 * idx + 2);
          const hit = isLeaf && val === rem;
          sb.add({
            operation: isLeaf ? `Leaf ${val} vs rem=${rem}` : `Node ${val}, rem=${rem - val}`,
            javaLines: isLeaf ? [4] : [5, 6],
            pythonLines: isLeaf ? [4] : [5, 6],
            variables: { node: val, rem, isLeaf, hit },
            dataStructures: { tree },
            highlights: [{ target: "node", key: idx, color: hit ? "green" : isLeaf ? "red" : "blue", label: String(rem) }],
            explanation: isLeaf ? (hit ? `Leaf ${val} matches remaining ${rem}!` : `Leaf ${val} != ${rem}.`) : `Subtract ${val} → remaining ${rem - val}.`,
            isIterationBoundary: true,
            dryRun: { node: val, rem, "leaf?": isLeaf ? (hit ? "HIT" : "miss") : "no" },
          });
          if (isLeaf) return hit;
          return dfs(2 * idx + 1, rem - val) || dfs(2 * idx + 2, rem - val);
        };

        const result = dfs(0, target);
        sb.add({ operation: `Return ${result}`, javaLines: [6], pythonLines: [6], variables: { result }, dataStructures: { tree }, explanation: result ? `Found root-to-leaf path summing to ${target}.` : `No path sums to ${target}.`, output: result, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
