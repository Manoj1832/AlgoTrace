import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] dp = new int[nums.length];
        Arrays.fill(dp, 1);
        int best = 1;
        for (int i = 1; i < nums.length; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
            }
            best = Math.max(best, dp[i]);
        }
        return best;
    }
}`;

const PYTHON = `class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        dp = [1] * len(nums)
        for i in range(1, len(nums)):
            for j in range(i):
                if nums[j] < nums[i]:
                    dp[i] = max(dp[i], dp[j] + 1)
        return max(dp)`;

export const lisProblem: ProblemDefinition = {
  id: 300,
  slug: "longest-increasing-subsequence",
  title: "Longest Increasing Subsequence",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Predecessor 1D DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/longest-increasing-subsequence/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-increasing-subsequence/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0300.Longest%20Increasing%20Subsequence" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/300/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-increasing-subsequence" },
  ],
  explanation: {
    problem: "Return the length of the longest strictly increasing subsequence in nums.",
    intuition: ["dp[i] = length of the longest strictly increasing subsequence ending at i.", "Initialize every dp[i] = 1 (element itself).", "For every j < i with nums[j] < nums[i], extend: dp[i] = max(dp[i], dp[j] + 1)."],
    whyItWorks: "Any strictly increasing subsequence ending at i must follow some smaller element at j < i.",
    commonMistake: ["Using <= instead of < allows equal elements to extend a strictly increasing subsequence."],
    edgeCases: ["Strictly decreasing → 1", "All equal → 1"],
    followUps: [{ question: "Optimize to O(n log n)?", answer: "Maintain a sorted tails list and binary search replacement positions (patience sorting)." }],
    hints: ["dp[i] = 1 + max(dp[j]) for all j < i with nums[j] < nums[i]."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "10, 9, 2, 5, 3, 7, 101, 18" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a non-empty array."),
  examples: [
    { name: "Standard", inputLabel: "[10,9,2,5,3,7,101,18]", input: { nums: [10, 9, 2, 5, 3, 7, 101, 18] }, expectedOutput: 4 },
    { name: "All Equal", inputLabel: "[7,7,7,7]", input: { nums: [7, 7, 7, 7] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "lis-dp",
      name: "1D DP O(n²)",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n)",
      intuition: ["For each i, extend the best strictly smaller predecessor j."],
      steps: ["Fill dp with 1.", "For i=1..n-1, check all j < i where nums[j] < nums[i].", "Return max(dp)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "nums[i]", "dp[i]", "best"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [10, 9, 2, 5, 3, 7, 101, 18]).map(Number);
        const dp = Array(nums.length).fill(1);
        let best = 1;
        const sb = new StepBuilder();

        for (let i = 1; i < nums.length; i++) {
          let bestJ = -1;
          for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
              dp[i] = dp[j] + 1;
              bestJ = j;
            }
          }
          best = Math.max(best, dp[i]);
          sb.add({
            operation: `dp[${i}] = ${dp[i]}`,
            javaLines: [8, 10],
            pythonLines: [7],
            variables: { i, val: nums[i], "dp[i]": dp[i], best },
            pointers: { i },
            dataStructures: {
              dp: [...dp],
              dpLabel: "dp (LIS ending at i)",
              formula: bestJ >= 0 ? `dp[${bestJ}] + 1 = ${dp[i]}` : `start new = 1`,
            },
            highlights: [
              { target: "dp", key: i, color: "blue", label: String(dp[i]) },
              ...(bestJ >= 0 ? [{ target: "dp", key: bestJ, color: "yellow" as const, label: "prev" }] : []),
            ],
            explanation: bestJ >= 0 ? `nums[${bestJ}]=${nums[bestJ]} < nums[${i}]=${nums[i]} → dp[${i}] = ${dp[i]}.` : `No smaller predecessor for ${nums[i]} → dp[${i}] = 1.`,
            isIterationBoundary: true,
            dryRun: { i, "nums[i]": nums[i], "dp[i]": dp[i], best },
          });
        }

        sb.add({
          operation: `Return best = ${best}`,
          javaLines: [12],
          pythonLines: [8],
          variables: { result: best },
          dataStructures: { dp: [...dp], dpLabel: "dp (LIS ending at i)" },
          explanation: `Longest strictly increasing subsequence length is ${best}.`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
