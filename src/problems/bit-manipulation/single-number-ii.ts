import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int singleNumber(int[] nums) {
        int ones = 0, twos = 0;
        for (int x : nums) {
            ones = (ones ^ x) & ~twos;
            twos = (twos ^ x) & ~ones;
        }
        return ones;
    }
}`;

const PYTHON = `class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        ones = twos = 0
        for x in nums:
            ones = (ones ^ x) & ~twos
            twos = (twos ^ x) & ~ones
        return ones`;

export const singleNumberIIProblem: ProblemDefinition = {
  id: 137,
  slug: "single-number-ii",
  title: "Single Number II",
  difficulty: "Medium",
  category: "bit-manipulation",
  pattern: "Mod-3 Bit State Machine",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/single-number-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/single-number-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0137.Single%20Number%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/137/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/single-number-ii" },
  ],
  explanation: {
    problem: "Every element appears three times except one, which appears exactly once. Find it in O(n) time and O(1) space.",
    intuition: ["Track two bitmasks: ones (bits seen 1 mod 3 times) and twos (bits seen 2 mod 3 times).", "When a bit arrives a third time, it clears from both masks.", "At the end, ones holds the unique element."],
    whyItWorks: "Each bit position cycles cleanly through states (0,0) → (1,0) → (0,1) → (0,0).",
    commonMistake: ["Updating twos using the old ones instead of the newly computed ones breaks the transition."],
    edgeCases: ["Negative numbers work identically in 32-bit two's complement"],
    followUps: [{ question: "Easier alternative to remember?", answer: "Count 1-bits at each position 0..31 mod 3 and reconstruct the integer." }],
    hints: ["Keep ones and twos bitmasks representing bit counts mod 3."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "2, 2, 3, 2" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a non-empty array."),
  examples: [
    { name: "Standard", inputLabel: "[2,2,3,2]", input: { nums: [2, 2, 3, 2] }, expectedOutput: 3 },
    { name: "Larger", inputLabel: "[0,1,0,1,0,1,99]", input: { nums: [0, 1, 0, 1, 0, 1, 99] }, expectedOutput: 99 },
  ],
  approaches: [
    {
      id: "bit-state-machine",
      name: "Ones / Twos Bitmasks",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Count every bit mod 3 in parallel using ones and twos."],
      steps: ["Init ones = 0, twos = 0.", "Update ones then twos for each x.", "Return ones."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "x", "ones", "twos"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [2, 2, 3, 2]).map(Number);
        let ones = 0, twos = 0;
        const sb = new StepBuilder();

        for (let i = 0; i < nums.length; i++) {
          const x = nums[i];
          ones = (ones ^ x) & ~twos;
          twos = (twos ^ x) & ~ones;
          sb.add({
            operation: `Process ${x}`,
            javaLines: [5, 6],
            pythonLines: [5, 6],
            variables: { i, x, ones, twos },
            pointers: { i },
            dataStructures: { array: nums, arrayLabel: "nums" },
            highlights: [{ target: "array", key: i, color: "blue", label: String(x) }],
            explanation: `After ${x}: ones=${ones} (count≡1), twos=${twos} (count≡2).`,
            isIterationBoundary: true,
            dryRun: { i, x, ones, twos },
          });
        }

        sb.add({
          operation: `Return ${ones}`,
          javaLines: [8],
          pythonLines: [7],
          variables: { result: ones },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: `All triples cleared — unique element is ${ones}.`,
          output: ones,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
