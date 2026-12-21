import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int singleNumber(int[] nums) {
        int ans = 0;
        for (int x : nums) ans ^= x;
        return ans;
    }
}`;

const PYTHON = `class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        ans = 0
        for x in nums:
            ans ^= x
        return ans`;

export const singleNumberProblem: ProblemDefinition = {
  id: 136,
  slug: "single-number",
  title: "Single Number",
  difficulty: "Easy",
  category: "bit-manipulation",
  pattern: "XOR Cancellation",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/single-number/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/single-number/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0136.Single%20Number" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/136/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/single-number" },
  ],
  explanation: {
    problem: "Every element appears twice except one. Find that single element in O(n) time and O(1) space.",
    intuition: ["XOR cancels equal pairs: a ^ a = 0.", "0 ^ b = b leaves the unique element.", "XOR is commutative and associative, so order does not matter."],
    whyItWorks: "Every paired element zeroes itself out regardless of position.",
    commonMistake: ["Using a HashSet uses O(n) extra space."],
    edgeCases: ["Negative numbers cancel identically via two's complement XOR"],
    followUps: [{ question: "What if every other element appears three times?", answer: "Track bit counts mod 3 (LeetCode 137)." }],
    hints: ["XOR every number together."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "4, 1, 2, 1, 2" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a non-empty array."),
  examples: [
    { name: "Standard", inputLabel: "[4,1,2,1,2]", input: { nums: [4, 1, 2, 1, 2] }, expectedOutput: 4 },
    { name: "Single", inputLabel: "[1]", input: { nums: [1] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "xor",
      name: "XOR Fold",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["a ^ a = 0 cancels all pairs."],
      steps: ["Initialize ans = 0.", "Fold ans ^= x for every element.", "Return ans."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "x", "ans"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [4, 1, 2, 1, 2]).map(Number);
        let ans = 0;
        const sb = new StepBuilder();

        for (let i = 0; i < nums.length; i++) {
          const prev = ans;
          ans ^= nums[i];
          sb.add({
            operation: `${prev} ^ ${nums[i]} = ${ans}`,
            javaLines: [4],
            pythonLines: [5],
            variables: { i, x: nums[i], ans },
            pointers: { i },
            dataStructures: { array: nums, arrayLabel: "nums" },
            highlights: [{ target: "array", key: i, color: "blue", label: String(nums[i]) }],
            explanation: `XOR accumulator: ${prev} ^ ${nums[i]} = ${ans}.`,
            isIterationBoundary: true,
            dryRun: { i, x: nums[i], ans },
          });
        }

        sb.add({
          operation: `Return ${ans}`,
          javaLines: [5],
          pythonLines: [6],
          variables: { result: ans },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: `All pairs cancelled — unique element is ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
