import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int removeElement(int[] nums, int val) {
        int k = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] != val) {
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }
}`;

const PYTHON = `class Solution:
    def removeElement(self, nums: list[int], val: int) -> int:
        k = 0
        for i, num in enumerate(nums):
            if num != val:
                nums[k] = num
                k += 1
        return k`;

export const removeElementProblem: ProblemDefinition = {
  id: 27,
  slug: "remove-element",
  title: "Remove Element",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Slow / Fast Pointers",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/remove-element/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/remove-element/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0027.Remove%20Element" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/27/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/remove-element" },
  ],
  explanation: {
    problem:
      "Remove all occurrences of val in nums in-place and return k, the count of elements not equal to val. Only the first k slots matter.",
    intuition: [
      "Use write pointer k to mark where the next valid element belongs.",
      "Scan every element with read pointer i.",
      "Whenever nums[i] != val, copy it to nums[k] and advance k.",
    ],
    whyItWorks:
      "Invariant: indices [0, k) always hold all kept elements seen so far, and since k <= i, copying never overwrites unread data.",
    commonMistake: [
      "Shifting the whole array on every deletion, turning O(n) into O(n²).",
      "Returning nums.length instead of k.",
    ],
    edgeCases: [
      "Empty array → return 0",
      "All elements equal val → return 0",
      "No element equals val → return nums.length",
    ],
    followUps: [
      {
        question: "What if val is rare and order doesn't matter?",
        answer: "Swap nums[i] with the last element and shrink n to minimize writes.",
      },
      {
        question: "Does this approach preserve relative order?",
        answer: "Yes, the kept elements remain in their exact original order.",
      },
    ],
    hints: [
      "Think of keeping a separate write index k starting at 0.",
      "Overwrite nums[k] only when nums[i] != val.",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums", type: "number-array", placeholder: "[3, 2, 2, 3]" },
    { key: "val", label: "val to remove", type: "number", placeholder: "3" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums)) return "Enter a valid array.";
    if (nums.length > 16) return "Keep array length <= 16.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "nums=[3,2,2,3], val=3", input: { nums: [3, 2, 2, 3], val: 3 }, expectedOutput: 2 },
    { name: "All Removed", inputLabel: "nums=[2,2,2], val=2", input: { nums: [2, 2, 2], val: 2 }, expectedOutput: 0 },
    { name: "None Removed", inputLabel: "nums=[1,2,3], val=9", input: { nums: [1, 2, 3], val: 9 }, expectedOutput: 3 },
    { name: "Empty Array", inputLabel: "nums=[], val=0", input: { nums: [], val: 0 }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "slow-fast",
      name: "Slow / Fast Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Pointer i scans every element.",
        "Pointer k writes only elements not equal to val.",
      ],
      steps: [
        "Set k = 0.",
        "Loop i from 0 to n - 1.",
        "If nums[i] != val, assign nums[k] = nums[i] and increment k.",
        "Return k.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "nums[i]", "keep?", "k", "nums"],
      simulate: (input) => {
        const nums = [...((input.nums as number[]) ?? [])];
        const val = Number(input.val ?? 0);
        const sb = new StepBuilder();
        let k = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { k, val },
          dataStructures: { array: [...nums], arrayLabel: "nums" },
          explanation: `Set write pointer k = 0. Target to remove: ${val}.`,
          dryRun: { i: "-", "nums[i]": "-", "keep?": "-", k: 0, nums: JSON.stringify(nums) },
        });

        for (let i = 0; i < nums.length; i++) {
          const keep = nums[i] !== val;
          if (keep) {
            nums[k] = nums[i];
            sb.add({
              operation: "Keep Element",
              javaLines: [5, 6, 7],
              pythonLines: [5, 6, 7],
              variables: { i, "nums[i]": nums[k], val, k: k + 1 },
              pointers: { i, k },
              dataStructures: { array: [...nums], arrayLabel: "nums" },
              highlights: [
                { target: "array", key: k, color: "green", label: "keep" },
              ],
              condition: `${nums[k]} != ${val}`,
              conditionResult: true,
              explanation: `Keep ${nums[k]} at index ${k}, advance k to ${k + 1}.`,
              isIterationBoundary: true,
              dryRun: { i, "nums[i]": nums[k], "keep?": "YES", k: k + 1, nums: JSON.stringify(nums) },
            });
            k++;
          } else {
            sb.add({
              operation: "Skip Element",
              javaLines: [5],
              pythonLines: [5],
              variables: { i, "nums[i]": nums[i], val, k },
              pointers: { i, k },
              dataStructures: { array: [...nums], arrayLabel: "nums" },
              highlights: [{ target: "array", key: i, color: "red", label: "skip" }],
              condition: `${nums[i]} != ${val}`,
              conditionResult: false,
              explanation: `nums[${i}] == ${val}, skip it. k stays at ${k}.`,
              isIterationBoundary: true,
              dryRun: { i, "nums[i]": nums[i], "keep?": "NO", k, nums: JSON.stringify(nums) },
            });
          }
        }

        sb.add({
          operation: "Return k",
          javaLines: [10],
          pythonLines: [8],
          variables: { k },
          dataStructures: { array: [...nums], arrayLabel: `nums (first ${k} valid)` },
          highlights: Array.from({ length: k }, (_, idx) => ({
            target: "array",
            key: idx,
            color: "green" as const,
          })),
          explanation: `Done. New logical length is k = ${k}.`,
          output: k,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
