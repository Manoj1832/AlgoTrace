import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const SEARCH_INSERT_JAVA = `class Solution {
    public int searchInsert(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low;
    }
}`;

const SEARCH_INSERT_PYTHON = `class Solution:
    def searchInsert(self, nums: list[int], target: int) -> int:
        low, high = 0, len(nums) - 1
        while low <= high:
            mid = low + (high - low) // 2
            if nums[mid] == target:
                return mid
            elif nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return low`;

export const searchInsertProblem: ProblemDefinition = {
  id: 35,
  slug: "search-insert-position",
  title: "Search Insert Position",
  difficulty: "Easy",
  category: "binary-search",
  pattern: "Lower Bound Binary Search",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/search-insert-position/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/search-insert-position/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0035.Search%20Insert%20Position" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/35/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/search-insert-position" },
  ],
  explanation: {
    problem:
      "Given a sorted array of distinct integers and a target value, return the index if target is found. Otherwise, return the index where it should be inserted in sorted order.",
    intuition: [
      "Binary search cuts the search range in half every iteration.",
      "If target is smaller than nums[mid], search left; if larger, search right.",
      "When the loop ends without finding target, low points to the exact insertion index.",
    ],
    whyItWorks:
      "The loop invariant keeps all elements before low strictly less than target and all elements after high strictly greater than target. When low > high, low is the exact insertion position.",
    commonMistake: [
      "Using (low + high) / 2 in Java which can overflow for very large arrays — prefer low + (high - low) / 2.",
      "Returning high instead of low when target is missing.",
    ],
    edgeCases: [
      "Target smaller than all elements → return 0",
      "Target larger than all elements → return nums.length",
      "Single element array",
    ],
    followUps: [
      {
        question: "What if the array contains duplicates and you want the first occurrence?",
        answer: "When nums[mid] >= target, shrink high = mid - 1 (standard lower_bound).",
      },
      {
        question: "Why return low at the end instead of high + 1?",
        answer: "When the while (low <= high) loop exits, low is always equal to high + 1.",
      },
    ],
    hints: [
      "Maintain search boundaries low = 0 and high = nums.length - 1.",
      "Track where low stops if the loop finishes without an exact match.",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums (sorted distinct integers)", type: "number-array", placeholder: "[1, 3, 5, 6]" },
    { key: "target", label: "target", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 number.";
    for (let i = 1; i < nums.length; i++) {
      if (nums[i] <= nums[i - 1]) return "nums must be strictly sorted in ascending order.";
    }
    if (nums.length > 16) return "Keep nums length <= 16.";
    return null;
  },
  examples: [
    { name: "Insert Middle", inputLabel: "nums = [1, 3, 5, 6], target = 2", input: { nums: [1, 3, 5, 6], target: 2 }, expectedOutput: 1 },
    { name: "Exact Match", inputLabel: "nums = [1, 3, 5, 6], target = 5", input: { nums: [1, 3, 5, 6], target: 5 }, expectedOutput: 2 },
    { name: "Insert at End", inputLabel: "nums = [1, 3, 5, 6], target = 7", input: { nums: [1, 3, 5, 6], target: 7 }, expectedOutput: 4 },
    { name: "Insert at Start", inputLabel: "nums = [1, 3, 5, 6], target = 0", input: { nums: [1, 3, 5, 6], target: 0 }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "binary-search",
      name: "Binary Search",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Compare target with the middle element.",
        "Eliminate half of the remaining range on each step.",
        "Return low as the insertion index if not found.",
      ],
      steps: [
        "Set low = 0, high = n - 1.",
        "While low <= high, compute mid = low + (high - low) / 2.",
        "If nums[mid] == target, return mid.",
        "If nums[mid] < target, set low = mid + 1; else high = mid - 1.",
        "Return low.",
      ],
      javaCode: SEARCH_INSERT_JAVA,
      pythonCode: SEARCH_INSERT_PYTHON,
      dryRunColumns: ["low", "mid", "high", "nums[mid]", "decision"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const target = Number(input.target ?? 0);
        const sb = new StepBuilder();
        let low = 0;
        let high = nums.length - 1;

        sb.add({
          operation: "Initialize Bounds",
          javaLines: [3],
          pythonLines: [3],
          variables: { low, high, target },
          pointers: { low, high },
          dataStructures: { array: nums, windowRange: [low, high], arrayLabel: "nums" },
          explanation: `Set search range [${low}, ${high}] for target ${target}.`,
          dryRun: { low, mid: "-", high, "nums[mid]": "-", decision: "init" },
        });

        while (low <= high) {
          const mid = low + Math.floor((high - low) / 2);
          const val = nums[mid];
          if (val === target) {
            sb.add({
              operation: "Target Found",
              javaLines: [5, 6, 7],
              pythonLines: [5, 6, 7],
              variables: { low, mid, high, "nums[mid]": val, target },
              pointers: { low, mid, high },
              dataStructures: { array: nums, windowRange: [low, high], arrayLabel: "nums" },
              highlights: [{ target: "array", key: mid, color: "green", label: "found" }],
              condition: `nums[${mid}] == ${target}`,
              conditionResult: true,
              explanation: `Found target ${target} at index ${mid}.`,
              output: mid,
              isIterationBoundary: true,
              isOutputStep: true,
              dryRun: { low, mid, high, "nums[mid]": val, decision: `return ${mid}` },
            });
            return sb.build();
          } else if (val < target) {
            sb.add({
              operation: "Discard Left Half",
              javaLines: [8, 9],
              pythonLines: [8, 9],
              variables: { low, mid, high, "nums[mid]": val, target },
              pointers: { low, mid, high },
              dataStructures: { array: nums, windowRange: [low, high], arrayLabel: "nums" },
              highlights: [{ target: "array", key: mid, color: "yellow", label: "mid" }],
              condition: `${val} < ${target}`,
              conditionResult: true,
              explanation: `${val} < ${target}, so discard left half and set low = ${mid + 1}.`,
              isIterationBoundary: true,
              dryRun: { low, mid, high, "nums[mid]": val, decision: `low = ${mid + 1}` },
            });
            low = mid + 1;
          } else {
            sb.add({
              operation: "Discard Right Half",
              javaLines: [10, 11],
              pythonLines: [10, 11],
              variables: { low, mid, high, "nums[mid]": val, target },
              pointers: { low, mid, high },
              dataStructures: { array: nums, windowRange: [low, high], arrayLabel: "nums" },
              highlights: [{ target: "array", key: mid, color: "yellow", label: "mid" }],
              condition: `${val} > ${target}`,
              conditionResult: true,
              explanation: `${val} > ${target}, so discard right half and set high = ${mid - 1}.`,
              isIterationBoundary: true,
              dryRun: { low, mid, high, "nums[mid]": val, decision: `high = ${mid - 1}` },
            });
            high = mid - 1;
          }
        }

        sb.add({
          operation: "Return Insert Position",
          javaLines: [14],
          pythonLines: [12],
          variables: { low, high, target, result: low },
          pointers: low < nums.length ? { insert: low } : {},
          dataStructures: { array: nums, windowRange: null, arrayLabel: "nums" },
          highlights:
            low < nums.length
              ? [{ target: "array", key: low, color: "green", label: "insert" }]
              : [],
          explanation: `Target not found. Insert ${target} at index low = ${low}.`,
          output: low,
          isOutputStep: true,
          dryRun: { low, mid: "-", high, "nums[mid]": "-", decision: `return ${low}` },
        });
        return sb.build();
      },
    },
  ],
};
