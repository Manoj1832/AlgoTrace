import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0];
        int best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            int extend = cur + nums[i];
            cur = Math.max(nums[i], extend);
            if (cur > best) {
                best = cur;
            }
        }
        return best;
    }
}`;

const PYTHON = `class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        cur = nums[0]
        best = nums[0]
        for i in range(1, len(nums)):
            extend = cur + nums[i]
            cur = max(nums[i], extend)
            if cur > best:
                best = cur
        return best`;

export const maxSubarrayProblem: ProblemDefinition = {
  id: 53,
  slug: "maximum-subarray",
  title: "Maximum Subarray",
  difficulty: "Medium",
  category: "kadanes-algorithm",
  pattern: "Kadane's Algorithm",
  visualizer: "kadane",
  leetcodeUrl: "https://leetcode.com/problems/maximum-subarray/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/maximum-subarray/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0053.Maximum%20Subarray" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/53/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/maximum-subarray" },
  ],
  explanation: {
    problem:
      "Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.",
    intuition: [
      "At each element, decide whether to extend the running subarray or restart at nums[i].",
      "If the previous sum is negative, restarting is always better.",
      "Track the global best sum across every step.",
    ],
    whyItWorks:
      "Any negative prefix strictly lowers any subarray that includes it, so dropping it preserves optimality.",
    commonMistake: [
      "Initializing best = 0 fails when every element is negative.",
    ],
    edgeCases: [
      "All negative numbers (e.g. [-3, -1, -2] → -1)",
      "Single element",
    ],
    followUps: [
      {
        question: "How to return the best subarray boundaries too?",
        answer: "Save curStart whenever restarting, and copy [curStart, i] when best updates.",
      },
      {
        question: "What if the array wraps around circularly?",
        answer: "Track both max and min Kadane sums (LeetCode 918).",
      },
    ],
    hints: [
      "Compare nums[i] against cur + nums[i] at each index.",
      "Keep best updated with max(best, cur).",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums", type: "number-array", placeholder: "[-2, 1, -3, 4, -1, 2, 1, -5, 4]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 integer.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Mixed", inputLabel: "[-2,1,-3,4,-1,2,1,-5,4]", input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, expectedOutput: 6 },
    { name: "All Negative", inputLabel: "[-3,-1,-2]", input: { nums: [-3, -1, -2] }, expectedOutput: -1 },
    { name: "Single", inputLabel: "[5]", input: { nums: [5] }, expectedOutput: 5 },
  ],
  approaches: [
    {
      id: "kadane",
      name: "Kadane's Algorithm",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Track cur (best subarray ending here) and best (global max).",
        "Restart at nums[i] whenever cur + nums[i] < nums[i].",
      ],
      steps: [
        "Set cur = nums[0], best = nums[0].",
        "Loop i from 1 to n - 1.",
        "Compute extend = cur + nums[i].",
        "cur = max(nums[i], extend).",
        "If cur > best, update best = cur.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "nums[i]", "extend", "decision", "cur", "best"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const sb = new StepBuilder();
        let cur = nums[0];
        let best = nums[0];
        let curStart = 0;
        let bestStart = 0;
        let bestEnd = 0;

        sb.add({
          operation: "Initialize cur & best",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { cur, best, i: 0 },
          pointers: { i: 0 },
          dataStructures: { array: nums, windowRange: [0, 0], arrayLabel: "nums", ans: best },
          highlights: [{ target: "array", key: 0, color: "green", label: "init" }],
          explanation: `Start with cur = best = nums[0] = ${nums[0]}.`,
          dryRun: { i: 0, "nums[i]": nums[0], extend: "-", decision: "init", cur, best },
        });

        for (let i = 1; i < nums.length; i++) {
          const extend = cur + nums[i];
          const restart = nums[i] > extend;
          if (restart) curStart = i;
          cur = Math.max(nums[i], extend);

          sb.add({
            operation: restart ? "Restart Subarray" : "Extend Subarray",
            javaLines: [6, 7],
            pythonLines: [6, 7],
            variables: { i, "nums[i]": nums[i], extend, cur, best },
            pointers: { i },
            dataStructures: {
              array: nums,
              windowRange: [curStart, i],
              arrayLabel: "nums (active subarray)",
              ans: best,
            },
            highlights: [{ target: "array", key: i, color: restart ? "orange" : "blue", label: restart ? "new" : "+ext" }],
            condition: `${nums[i]} > ${extend}`,
            conditionResult: restart,
            explanation: restart
              ? `Restart at index ${i} (${nums[i]} > ${extend}). cur = ${cur}.`
              : `Extend subarray (${extend} >= ${nums[i]}). cur = ${cur}.`,
            isIterationBoundary: true,
            dryRun: { i, "nums[i]": nums[i], extend, decision: restart ? "restart" : "extend", cur, best },
          });

          if (cur > best) {
            best = cur;
            bestStart = curStart;
            bestEnd = i;
            sb.add({
              operation: "New Global Best!",
              javaLines: [8, 9],
              pythonLines: [8, 9],
              variables: { i, cur, best, range: `[${bestStart}..${bestEnd}]` },
              pointers: { i },
              dataStructures: {
                array: nums,
                windowRange: [bestStart, bestEnd],
                arrayLabel: "nums (new best)",
                ans: best,
              },
              highlights: Array.from({ length: bestEnd - bestStart + 1 }, (_, k) => ({
                target: "array",
                key: bestStart + k,
                color: "green" as const,
              })),
              condition: `${cur} > prev best`,
              conditionResult: true,
              explanation: `New best sum = ${best} over subarray [${bestStart}..${bestEnd}].`,
              dryRun: { i, "nums[i]": nums[i], extend, decision: "NEW BEST", cur, best },
            });
          }
        }

        sb.add({
          operation: "Return Best Sum",
          javaLines: [12],
          pythonLines: [10],
          variables: { best, range: `[${bestStart}..${bestEnd}]` },
          dataStructures: {
            array: nums,
            windowRange: [bestStart, bestEnd],
            arrayLabel: "nums (best subarray)",
            ans: best,
          },
          highlights: Array.from({ length: bestEnd - bestStart + 1 }, (_, k) => ({
            target: "array",
            key: bestStart + k,
            color: "green" as const,
          })),
          explanation: `Maximum subarray sum is ${best} (${nums.slice(bestStart, bestEnd + 1).join(" + ")}).`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
