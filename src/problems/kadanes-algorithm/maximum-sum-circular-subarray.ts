import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxSubarraySumCircular(int[] nums) {
        int total = 0, curMax = 0, maxSum = nums[0], curMin = 0, minSum = nums[0];
        for (int x : nums) {
            curMax = Math.max(x, curMax + x);
            maxSum = Math.max(maxSum, curMax);
            curMin = Math.min(x, curMin + x);
            minSum = Math.min(minSum, curMin);
            total += x;
        }
        return maxSum > 0 ? Math.max(maxSum, total - minSum) : maxSum;
    }
}`;

const PYTHON = `class Solution:
    def maxSubarraySumCircular(self, nums: list[int]) -> int:
        total = cur_max = cur_min = 0
        max_sum = min_sum = nums[0]
        for x in nums:
            cur_max = max(x, cur_max + x); max_sum = max(max_sum, cur_max)
            cur_min = min(x, cur_min + x); min_sum = min(min_sum, cur_min)
            total += x
        return max(max_sum, total - min_sum) if max_sum > 0 else max_sum`;

export const maxCircularSubarrayProblem: ProblemDefinition = {
  id: 918,
  slug: "maximum-sum-circular-subarray",
  title: "Maximum Sum Circular Subarray",
  difficulty: "Medium",
  category: "kadanes-algorithm",
  pattern: "Kadane Max & Min Complement",
  visualizer: "kadane",
  leetcodeUrl: "https://leetcode.com/problems/maximum-sum-circular-subarray/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/maximum-sum-circular-subarray/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0900-0999/0918.Maximum%20Sum%20Circular%20Subarray" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/918/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/maximum-sum-circular-subarray" },
  ],
  explanation: {
    problem: "Find the maximum possible sum of a non-empty subarray in a circular array.",
    intuition: ["A best subarray either lies flat (normal Kadane maxSum) or wraps around (total - minSum).", "Track both curMax/maxSum and curMin/minSum in one pass.", "If all numbers are negative (maxSum <= 0), return maxSum directly."],
    whyItWorks: "Any wrapping subarray is the complement of a contiguous middle subarray; minimizing the middle maximizes the wrap.",
    commonMistake: ["Returning total - minSum when all numbers are negative yields 0 (an empty subarray, invalid)."],
    edgeCases: ["All negative [-3,-2,-3] → -2", "Single element [5] → 5"],
    followUps: [{ question: "Why guard with maxSum > 0?", answer: "When all elements are <= 0, total == minSum so total - minSum would select zero elements." }],
    hints: ["Best circular subarray = max(maxSum, total - minSum) unless all elements are negative."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "5, -3, 5" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Enter at least one number."),
  examples: [
    { name: "Wrap Around", inputLabel: "[5,-3,5]", input: { nums: [5, -3, 5] }, expectedOutput: 10 },
    { name: "All Negative", inputLabel: "[-3,-2,-3]", input: { nums: [-3, -2, -3] }, expectedOutput: -2 },
    { name: "Normal Max", inputLabel: "[1,-2,3,-2]", input: { nums: [1, -2, 3, -2] }, expectedOutput: 3 },
  ],
  approaches: [
    {
      id: "kadane-dual",
      name: "Dual Kadane",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Compute normal maxSum and wrapped total - minSum in one sweep."],
      steps: ["Update curMax/maxSum and curMin/minSum.", "Accumulate total.", "Return maxSum > 0 ? max(maxSum, total - minSum) : maxSum."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "x", "maxSum", "minSum", "total"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [5, -3, 5]).map(Number);
        let total = 0, curMax = 0, maxSum = nums[0], curMin = 0, minSum = nums[0];
        const sb = new StepBuilder();

        for (let i = 0; i < nums.length; i++) {
          const x = nums[i];
          curMax = Math.max(x, curMax + x);
          maxSum = Math.max(maxSum, curMax);
          curMin = Math.min(x, curMin + x);
          minSum = Math.min(minSum, curMin);
          total += x;
          sb.add({
            operation: `Process nums[${i}]=${x}`,
            javaLines: [5, 6, 7, 8, 9],
            pythonLines: [6, 7, 8],
            variables: { i, x, curMax, maxSum, curMin, minSum, total },
            pointers: { i },
            dataStructures: { array: nums, arrayLabel: "circular nums" },
            highlights: [{ target: "array", key: i, color: "blue", label: String(x) }],
            explanation: `maxSum=${maxSum}, minSum=${minSum}, total=${total}, wrap=${total - minSum}.`,
            isIterationBoundary: true,
            dryRun: { i, x, maxSum, minSum, total },
          });
        }

        const result = maxSum > 0 ? Math.max(maxSum, total - minSum) : maxSum;
        sb.add({
          operation: "Return best",
          javaLines: [11],
          pythonLines: [9],
          variables: { result, maxSum, wrap: total - minSum },
          dataStructures: { array: nums, arrayLabel: "circular nums" },
          explanation: maxSum > 0 ? `max(${maxSum}, ${total} - (${minSum})) = ${result}.` : `All non-positive — return maxSum = ${result}.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
