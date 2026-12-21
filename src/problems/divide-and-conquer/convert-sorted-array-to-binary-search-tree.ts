import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public TreeNode sortedArrayToBST(int[] nums) {
        return build(nums, 0, nums.length - 1);
    }
    private TreeNode build(int[] nums, int l, int r) {
        if (l > r) return null;
        int mid = l + (r - l) / 2;
        TreeNode root = new TreeNode(nums[mid]);
        root.left = build(nums, l, mid - 1);
        root.right = build(nums, mid + 1, r);
        return root;
    }
}`;

const PYTHON = `class Solution:
    def sortedArrayToBST(self, nums: list[int]) -> Optional[TreeNode]:
        def build(l: int, r: int):
            if l > r: return None
            mid = (l + r) // 2
            node = TreeNode(nums[mid])
            node.left = build(l, mid - 1)
            node.right = build(mid + 1, r)
            return node
        return build(0, len(nums) - 1)`;

export const sortedArrayToBstProblem: ProblemDefinition = {
  id: 108,
  slug: "convert-sorted-array-to-binary-search-tree",
  title: "Convert Sorted Array to Binary Search Tree",
  difficulty: "Easy",
  category: "divide-and-conquer",
  pattern: "Midpoint Divide & Conquer",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0108.Convert%20Sorted%20Array%20to%20Binary%20Search%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/108/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/convert-sorted-array-to-binary-search-tree" },
  ],
  explanation: {
    problem: "Convert a strictly ascending integer array into a height-balanced Binary Search Tree.",
    intuition: ["Pick the middle element nums[mid] as the subtree root.", "Recursively build left subtree from [l..mid-1] and right from [mid+1..r].", "Equal halves guarantee height difference <= 1 everywhere."],
    whyItWorks: "Choosing the midpoint balances node counts on both sides at every recursion level.",
    commonMistake: ["Passing l + 1 instead of mid + 1 causes infinite recursion."],
    edgeCases: ["Empty range l > r returns null", "Even-length slices have two valid mid choices"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(log n) recursion stack." }],
    hints: ["Choose the middle element as the root of each subarray."],
  },
  inputFields: [{ key: "nums", label: "nums (sorted)", type: "number-array", placeholder: "-10, -3, 0, 5, 9" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a sorted array."),
  examples: [
    { name: "5 elements", inputLabel: "[-10,-3,0,5,9]", input: { nums: [-10, -3, 0, 5, 9] }, expectedOutput: [0, -10, 5, null, -3, null, 9] },
  ],
  approaches: [
    {
      id: "dc-mid",
      name: "Midpoint Recursion",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(log n)",
      intuition: ["Use nums[mid] as root, recurse on left and right halves."],
      steps: ["Base case l > r returns null.", "mid = (l + r) / 2.", "Build left [l..mid-1] and right [mid+1..r]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["range", "mid", "val"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [-10, -3, 0, 5, 9]).map(Number);
        const sb = new StepBuilder();
        const tree: (number | null)[] = [];

        const setNode = (idx: number, val: number) => {
          while (tree.length <= idx) tree.push(null);
          tree[idx] = val;
        };

        const build = (l: number, r: number, heapIdx: number) => {
          if (l > r) return;
          const mid = l + Math.floor((r - l) / 2);
          setNode(heapIdx, nums[mid]);
          sb.add({
            operation: `Create node ${nums[mid]} ([${l}..${r}])`,
            javaLines: [7, 8],
            pythonLines: [5, 6],
            variables: { l, r, mid, val: nums[mid] },
            pointers: { l, mid, r },
            dataStructures: { tree: [...tree] },
            highlights: [{ target: "node", key: heapIdx, color: "blue", label: String(nums[mid]) }],
            explanation: `Pick mid=${mid} (value ${nums[mid]}) as root of [${l}..${r}].`,
            isIterationBoundary: true,
            dryRun: { range: `[${l}..${r}]`, mid, val: nums[mid] },
          });
          build(l, mid - 1, 2 * heapIdx + 1);
          build(mid + 1, r, 2 * heapIdx + 2);
        };

        build(0, nums.length - 1, 0);
        sb.add({
          operation: "Return balanced BST",
          javaLines: [3],
          pythonLines: [10],
          variables: { result: tree },
          dataStructures: { tree: [...tree] },
          explanation: `Built height-balanced BST from ${nums.length} sorted elements.`,
          output: [...tree],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
