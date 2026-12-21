import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const ROB_JAVA = `class Solution {
    public int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = Math.max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`;

const ROB_PYTHON = `class Solution:
    def rob(self, nums: list[int]) -> int:
        prev2 = prev1 = 0
        for x in nums:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1`;

export const houseRobberProblem: ProblemDefinition = {
  id: 198,
  slug: "house-robber",
  title: "House Robber",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Take / Skip Rolling DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/house-robber/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/house-robber/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0198.House%20Robber" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/198/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/house-robber" },
  ],
  explanation: {
    problem:
      "You are given an array representing cash in each house along a street. Adjacent houses cannot both be robbed. Return the maximum total you can collect.",
    intuition: [
      "At house i, choose the better option: skip it (prev1) or rob it (prev2 + nums[i]).",
      "You only need the best totals from the previous two houses.",
      "Track prev2 and prev1 in O(1) extra space.",
    ],
    whyItWorks:
      "Every valid selection up to house i either excludes house i (reusing best up to i-1) or includes house i (forcing exclusion of i-1 and reusing best up to i-2).",
    commonMistake: [
      "Assuming greedy even-vs-odd indexing works — it fails on [2, 1, 1, 2] where optimal is 2 + 2 = 4.",
    ],
    edgeCases: [
      "Single house → return nums[0]",
      "[2, 1, 1, 2] → skip both middle houses, return 4",
    ],
    followUps: [
      {
        question: "What if the houses are arranged in a circle?",
        answer: "Take max(rob(0..n-2), rob(1..n-1)) since the first and last cannot both be robbed (LeetCode 213).",
      },
    ],
    hints: [
      "If you rob house i, which previous house is blocked?",
      "Write the recurrence: dp[i] = max(dp[i-1], dp[i-2] + nums[i]).",
    ],
  },
  inputFields: [
    { key: "nums", label: "houses (comma-separated values)", type: "number-array", placeholder: "2, 7, 9, 3, 1" },
  ],
  validateInput: (input) => {
    const arr = Array.isArray(input.nums) ? input.nums : [];
    if (arr.length === 0) return "Enter at least one house value.";
    if (arr.length > 10) return "Use 10 or fewer houses for clarity.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "[2, 7, 9, 3, 1]", input: { nums: [2, 7, 9, 3, 1] }, expectedOutput: 12 },
    { name: "Skip Two", inputLabel: "[2, 1, 1, 2]", input: { nums: [2, 1, 1, 2] }, expectedOutput: 4 },
    { name: "Single House", inputLabel: "[5]", input: { nums: [5] }, expectedOutput: 5 },
  ],
  approaches: [
    {
      id: "rolling-dp",
      name: "Rolling 1D DP",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Keep prev2 = best up to i-2 and prev1 = best up to i-1.",
        "For each house x, cur = max(prev1, prev2 + x).",
      ],
      steps: [
        "Initialize prev2 = 0, prev1 = 0.",
        "For each house value x, compare skip (prev1) vs rob (prev2 + x).",
        "Shift prev2 = prev1, prev1 = cur.",
        "Return prev1.",
      ],
      javaCode: ROB_JAVA,
      pythonCode: ROB_PYTHON,
      dryRunColumns: ["house", "val", "skip", "rob", "best"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [2, 7, 9, 3, 1]).map(Number);
        const sb = new StepBuilder();
        const n = nums.length;

        // Track DP table and optimal take/skip reconstruction for display
        const dp: number[] = Array(n).fill(0);
        const pick: boolean[] = Array(n).fill(false);

        let prev2 = 0;
        let prev1 = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { prev2: 0, prev1: 0 },
          dataStructures: {
            houses: {
              values: nums,
              currentIndex: -1,
              robbed: [],
              skipped: [],
              prev2: 0,
              prev1: 0,
              formula: "cur = max(prev1, prev2 + x)",
            },
            dp: Array(n).fill(null),
            dpLabel: "best[]",
          },
          explanation: "Start with prev2 = 0 and prev1 = 0 before visiting any house.",
          dryRun: { house: "-", val: "-", skip: 0, rob: 0, best: 0 },
        });

        for (let i = 0; i < n; i++) {
          const x = nums[i];
          const takeVal = prev2 + x;
          const skipVal = prev1;
          const cur = Math.max(skipVal, takeVal);
          dp[i] = cur;
          pick[i] = takeVal >= skipVal;

          // Reconstruct best non-adjacent subset up to house i
          const robbed: number[] = [];
          const skipped: number[] = [];
          let k = i;
          while (k >= 0) {
            if (pick[k]) {
              robbed.push(k);
              if (k - 1 >= 0) skipped.push(k - 1);
              k -= 2;
            } else {
              skipped.push(k);
              k -= 1;
            }
          }

          sb.add({
            operation: takeVal >= skipVal ? `Rob h${i} ($${x})` : `Skip h${i} ($${x})`,
            javaLines: [5, 6, 7],
            pythonLines: [5],
            variables: { i, x, skip: skipVal, rob: takeVal, cur },
            dataStructures: {
              houses: {
                values: nums,
                currentIndex: i,
                robbed,
                skipped,
                prev2,
                prev1,
                formula: `max(${skipVal}, ${prev2}+${x}) = ${cur}`,
              },
              dp: [...dp.slice(0, i + 1), ...Array(Math.max(0, n - i - 1)).fill(null)],
              dpLabel: "best[]",
            },
            highlights: [
              { target: "dp", key: i, color: takeVal >= skipVal ? "green" : "blue", label: `h${i}` },
            ],
            condition: `${takeVal} >= ${skipVal}`,
            conditionResult: takeVal >= skipVal,
            explanation:
              takeVal >= skipVal
                ? `Rob house ${i} ($${x}): ${prev2} + ${x} = ${takeVal} beats skipping (${skipVal}).`
                : `Skip house ${i} ($${x}): keeping ${skipVal} beats robbing (${takeVal}).`,
            isIterationBoundary: true,
            dryRun: { house: `h${i}`, val: `$${x}`, skip: skipVal, rob: takeVal, best: cur },
          });

          prev2 = prev1;
          prev1 = cur;
        }

        // Final reconstruction
        const finalRobbed: number[] = [];
        const finalSkipped: number[] = [];
        let k = n - 1;
        while (k >= 0) {
          if (pick[k]) {
            finalRobbed.push(k);
            if (k - 1 >= 0) finalSkipped.push(k - 1);
            k -= 2;
          } else {
            finalSkipped.push(k);
            k -= 1;
          }
        }

        sb.add({
          operation: "Return Max Loot",
          javaLines: [9],
          pythonLines: [6],
          variables: { result: prev1 },
          dataStructures: {
            houses: {
              values: nums,
              currentIndex: -1,
              robbed: finalRobbed,
              skipped: finalSkipped,
              prev1,
              done: true,
              formula: `Max loot = $${prev1}`,
            },
            dp,
            dpLabel: "best[]",
          },
          highlights: [{ target: "dp", key: n - 1, color: "green", label: "ans" }],
          explanation: `Maximum money robbed without adjacent houses: $${prev1}.`,
          output: prev1,
          isOutputStep: true,
          dryRun: { house: "done", val: "-", skip: "-", rob: "-", best: prev1 },
        });

        return sb.build();
      },
    },
  ],
};
