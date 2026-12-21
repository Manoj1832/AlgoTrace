import type { ProblemDefinition, StackFrame } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const MAX_DEPTH_JAVA = `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) {
            return 0;
        }
        int left = maxDepth(root.left);
        int right = maxDepth(root.right);
        return 1 + Math.max(left, right);
    }
}`;

const MAX_DEPTH_PYTHON = `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if root is None:
            return 0
        left = self.maxDepth(root.left)
        right = self.maxDepth(root.right)
        return 1 + max(left, right)`;

export const maxDepthTreeProblem: ProblemDefinition = {
  id: 104,
  slug: "maximum-depth-of-binary-tree",
  title: "Maximum Depth of Binary Tree",
  difficulty: "Easy",
  category: "binary-tree-general",
  pattern: "DFS Postorder Recursion",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0104.Maximum%20Depth%20of%20Binary%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/104/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/depth-of-binary-tree" },
  ],
  explanation: {
    problem:
      "Given the root of a binary tree, return its maximum depth — the number of nodes along the longest path from the root down to the farthest leaf.",
    intuition: [
      "An empty tree has depth 0.",
      "A node's depth is 1 plus the greater depth of its left and right subtrees.",
      "Postorder DFS solves children first, then combines results on the way back up.",
    ],
    whyItWorks:
      "By mathematical induction, every recursive call returns the exact height of its subtree, so root returns the height of the full tree.",
    commonMistake: [
      "Forgetting the + 1 for the current node.",
      "Confusing number of nodes (depth) with number of edges.",
    ],
    edgeCases: [
      "Empty tree ([]) → return 0",
      "Single node ([1]) → return 1",
      "Skewed tree → depth equals n",
    ],
    followUps: [
      {
        question: "How would you solve this iteratively without recursion?",
        answer: "Use BFS with a queue, counting the number of levels processed.",
      },
      {
        question: "What is the space complexity for a balanced vs skewed tree?",
        answer: "O(log n) for a balanced tree, O(n) worst case for a skewed tree.",
      },
    ],
    hints: [
      "Base case: if root is null, return 0.",
      "Combine left and right subtree depths with 1 + max(left, right).",
    ],
  },
  inputFields: [
    {
      key: "tree",
      label: "tree (level-order array)",
      type: "tree",
      placeholder: "[3, 9, 20, null, null, 15, 7]",
    },
  ],
  validateInput: (input) => {
    const arr = input.tree as (number | null)[];
    if (!Array.isArray(arr)) return "Enter a valid level-order array.";
    if (arr.length > 15) return "Keep tree array length <= 15.";
    return null;
  },
  examples: [
    { name: "Balanced", inputLabel: "[3, 9, 20, null, null, 15, 7]", input: { tree: [3, 9, 20, null, null, 15, 7] }, expectedOutput: 3 },
    { name: "Empty Tree", inputLabel: "[]", input: { tree: [] }, expectedOutput: 0 },
    { name: "Single Node", inputLabel: "[1]", input: { tree: [1] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "dfs",
      name: "DFS Recursion",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: [
        "Return 0 for null nodes.",
        "Compute left and right subtree depths recursively.",
        "Return 1 + max(left, right).",
      ],
      steps: [
        "If node is null, return 0.",
        "Recursively compute left = maxDepth(node.left).",
        "Recursively compute right = maxDepth(node.right).",
        "Return 1 + max(left, right).",
      ],
      javaCode: MAX_DEPTH_JAVA,
      pythonCode: MAX_DEPTH_PYTHON,
      dryRunColumns: ["node", "left", "right", "return"],
      simulate: (input) => {
        const tree = (input.tree as (number | null)[]) ?? [];
        const sb = new StepBuilder();
        const callStack: StackFrame[] = [];
        const nodeBadges: Record<number, string> = {};

        const dfs = (idx: number): number => {
          const val = idx < tree.length ? tree[idx] : null;
          const label = val === null || val === undefined ? "maxDepth(null)" : `maxDepth(${val})`;
          const frameId = `f-${idx}-${callStack.length}`;

          if (val === null || val === undefined) {
            sb.add({
              operation: "Base Case (null)",
              javaLines: [3, 4],
              pythonLines: [3, 4],
              variables: { node: "null", return: 0 },
              dataStructures: { tree, nodeBadges },
              callStack: [...callStack, { id: frameId, label, args: {}, returnValue: 0, status: "returned" }],
              condition: "root == null",
              conditionResult: true,
              explanation: "Null child contributes depth 0.",
              dryRun: { node: "null", left: "-", right: "-", return: 0 },
            });
            return 0;
          }

          callStack.push({ id: frameId, label, args: { node: val }, status: "active" });
          sb.add({
            operation: `Enter Node ${val}`,
            javaLines: [2, 6],
            pythonLines: [2, 5],
            variables: { node: val, stackDepth: callStack.length },
            dataStructures: { tree, nodeBadges },
            highlights: [{ target: "node", key: idx, color: "blue", label: "cur" }],
            callStack: [...callStack],
            explanation: `Visit node ${val}. First compute left subtree depth.`,
            isIterationBoundary: true,
            dryRun: { node: val, left: "...", right: "...", return: "..." },
          });

          const left = dfs(2 * idx + 1);
          const right = dfs(2 * idx + 2);
          const res = 1 + Math.max(left, right);
          nodeBadges[idx] = `d=${res}`;

          callStack.pop();
          sb.add({
            operation: `Return from Node ${val}`,
            javaLines: [8],
            pythonLines: [7],
            variables: { node: val, left, right, return: res },
            dataStructures: { tree, nodeBadges },
            highlights: [{ target: "node", key: idx, color: "green" }],
            callStack: [...callStack],
            explanation: `Node ${val}: 1 + max(${left}, ${right}) = ${res}.`,
            output: idx === 0 ? res : undefined,
            isOutputStep: idx === 0,
            dryRun: { node: val, left, right, return: res },
          });
          return res;
        };

        const ans = dfs(0);
        if (tree.length === 0 || tree[0] === null) {
          sb.add({
            operation: "Final Result",
            javaLines: [4],
            pythonLines: [4],
            variables: { result: ans },
            dataStructures: { tree, nodeBadges },
            explanation: "Empty tree has maximum depth 0.",
            output: 0,
            isOutputStep: true,
          });
        }
        return sb.build();
      },
    },
  ],
};
