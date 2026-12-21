import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const MIN_SUBARRAY_JAVA = `class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int left = 0, sum = 0;
        int minLen = Integer.MAX_VALUE;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum >= target) {
                minLen = Math.min(minLen, right - left + 1);
                sum -= nums[left];
                left++;
            }
        }
        return minLen == Integer.MAX_VALUE ? 0 : minLen;
    }
}`;

const MIN_SUBARRAY_PYTHON = `class Solution:
    def minSubArrayLen(self, target: int, nums: list[int]) -> int:
        left = 0
        window_sum = 0
        min_len = float("inf")
        for right, num in enumerate(nums):
            window_sum += num
            while window_sum >= target:
                min_len = min(min_len, right - left + 1)
                window_sum -= nums[left]
                left += 1
        return 0 if min_len == float("inf") else min_len`;

export const minSubarraySumProblem: ProblemDefinition = {
  id: 209,
  slug: "minimum-size-subarray-sum",
  title: "Minimum Size Subarray Sum",
  difficulty: "Medium",
  category: "sliding-window",
  pattern: "Variable Sliding Window",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/minimum-size-subarray-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-size-subarray-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0209.Minimum%20Size%20Subarray%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/209/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-size-subarray-sum" },
  ],
  explanation: {
    problem:
      "Given an array of positive integers nums and a positive integer target, return the minimal length of a contiguous subarray whose sum is greater than or equal to target. Return 0 if none exists.",
    intuition: [
      "All numbers are positive, so expanding right always increases the sum and shrinking left always decreases it.",
      "Expand right until sum >= target.",
      "Then shrink left greedily to find the shortest valid window ending at right.",
    ],
    whyItWorks:
      "Each element enters and leaves the window at most once, so the nested while loop still runs in linear O(n) total time.",
    commonMistake: [
      "Using if instead of while when shrinking left, missing shorter valid windows.",
      "Applying this pattern when negative numbers exist (monotonicity breaks).",
    ],
    edgeCases: [
      "Total sum < target → return 0",
      "Single element >= target → return 1",
      "Entire array needed → return nums.length",
    ],
    followUps: [
      {
        question: "What if nums can contain negative numbers?",
        answer: "Sliding window breaks; use prefix sums with a monotonic deque (LeetCode 862).",
      },
      {
        question: "Is there an O(n log n) alternative?",
        answer: "Build prefix sums (strictly increasing for positive nums) and binary search for prefix[i] + target.",
      },
    ],
    hints: [
      "Keep two pointers left and right bounding the active window.",
      "Whenever sum >= target, record the length and shrink from the left.",
    ],
  },
  inputFields: [
    { key: "target", label: "target (positive integer)", type: "number", placeholder: "7" },
    { key: "nums", label: "nums (positive integers)", type: "number-array", placeholder: "[2, 3, 1, 2, 4, 3]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    const target = Number(input.target);
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 positive integer.";
    if (nums.some((n) => n <= 0)) return "All elements must be positive (> 0).";
    if (target <= 0) return "target must be positive (> 0).";
    if (nums.length > 18) return "Keep nums length <= 18.";
    return null;
  },
  examples: [
    {
      name: "Normal Case",
      inputLabel: "target = 7, nums = [2, 3, 1, 2, 4, 3]",
      input: { target: 7, nums: [2, 3, 1, 2, 4, 3] },
      expectedOutput: 2,
    },
    {
      name: "No Valid Subarray",
      inputLabel: "target = 11, nums = [1, 1, 1, 1, 1]",
      input: { target: 11, nums: [1, 1, 1, 1, 1] },
      expectedOutput: 0,
    },
    {
      name: "Single Element Match",
      inputLabel: "target = 4, nums = [1, 4, 4]",
      input: { target: 4, nums: [1, 4, 4] },
      expectedOutput: 1,
    },
  ],
  approaches: [
    {
      id: "sliding-window",
      name: "Sliding Window",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Expand the right edge to accumulate sum.",
        "Shrink the left edge as long as sum >= target.",
        "Track the smallest valid window length.",
      ],
      steps: [
        "Initialize left = 0, sum = 0, minLen = infinity.",
        "For each right from 0 to n - 1, add nums[right] to sum.",
        "While sum >= target, update minLen = min(minLen, right - left + 1).",
        "Subtract nums[left] from sum and increment left.",
        "Return minLen (or 0 if unchanged).",
      ],
      javaCode: MIN_SUBARRAY_JAVA,
      pythonCode: MIN_SUBARRAY_PYTHON,
      dryRunColumns: ["l", "r", "sum", "action", "minLen"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const target = Number(input.target ?? 0);
        const sb = new StepBuilder();
        let left = 0;
        let sum = 0;
        let minLen = Infinity;

        sb.add({
          operation: "Initialize Window",
          javaLines: [3, 4],
          pythonLines: [3, 4, 5],
          variables: { left, right: 0, sum, target, minLen: "∞" },
          dataStructures: { array: nums, windowRange: null, arrayLabel: "nums" },
          explanation: "Start with an empty window and minLen = infinity.",
          dryRun: { l: 0, r: "-", sum: 0, action: "init", minLen: "∞" },
        });

        for (let right = 0; right < nums.length; right++) {
          sum += nums[right];
          sb.add({
            operation: "Expand Right",
            javaLines: [5, 6],
            pythonLines: [6, 7],
            variables: { left, right, sum, target, minLen: minLen === Infinity ? "∞" : minLen },
            pointers: { l: left, r: right },
            dataStructures: { array: nums, windowRange: [left, right], arrayLabel: "nums" },
            highlights: [{ target: "array", key: right, color: "blue", label: "+add" }],
            condition: `${sum} >= ${target}`,
            conditionResult: sum >= target,
            explanation: `Add nums[${right}] = ${nums[right]}. Window sum is now ${sum}.`,
            isIterationBoundary: true,
            dryRun: {
              l: left,
              r: right,
              sum,
              action: `expand (+${nums[right]})`,
              minLen: minLen === Infinity ? "∞" : minLen,
            },
          });

          while (sum >= target) {
            const winLen = right - left + 1;
            const improved = winLen < minLen;
            if (improved) minLen = winLen;

            sb.add({
              operation: "Shrink Left",
              javaLines: [7, 8, 9, 10],
              pythonLines: [8, 9, 10, 11],
              variables: { left, right, winLen, sum, target, minLen },
              pointers: { l: left, r: right },
              dataStructures: { array: nums, windowRange: [left, right], arrayLabel: "nums" },
              highlights: [
                { target: "array", key: left, color: "red", label: "-pop" },
                ...(improved ? [{ target: "array", key: right, color: "green" as const }] : []),
              ],
              condition: `${sum} >= ${target}`,
              conditionResult: true,
              explanation: `Valid window [${left}..${right}] has length ${winLen}. minLen = ${minLen}. Remove nums[${left}] = ${nums[left]}.`,
              dryRun: {
                l: left,
                r: right,
                sum,
                action: `shrink (-${nums[left]})`,
                minLen,
              },
            });
            sum -= nums[left];
            left++;
          }
        }

        const ans = minLen === Infinity ? 0 : minLen;
        sb.add({
          operation: "Return Result",
          javaLines: [13],
          pythonLines: [12],
          variables: { target, result: ans },
          dataStructures: { array: nums, windowRange: null, arrayLabel: "nums" },
          explanation: ans === 0 ? "No subarray reached target." : `Minimum subarray length is ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
