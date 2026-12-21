import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int rangeBitwiseAnd(int left, int right) {
        int shift = 0;
        while (left < right) {
            left >>= 1;
            right >>= 1;
            shift++;
        }
        return left << shift;
    }
}`;

const PYTHON = `class Solution:
    def rangeBitwiseAnd(self, left: int, right: int) -> int:
        shift = 0
        while left < right:
            left >>= 1
            right >>= 1
            shift += 1
        return left << shift`;

export const bitwiseAndRangeProblem: ProblemDefinition = {
  id: 201,
  slug: "bitwise-and-of-numbers-range",
  title: "Bitwise AND of Numbers Range",
  difficulty: "Medium",
  category: "bit-manipulation",
  pattern: "Common Binary Prefix",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/bitwise-and-of-numbers-range/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/bitwise-and-of-numbers-range/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0201.Bitwise%20AND%20of%20Numbers%20Range" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/201/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/bitwise-and-of-numbers-range" },
  ],
  explanation: {
    problem: "Return the bitwise AND of all integers in the inclusive range [left, right].",
    intuition: ["Any bit position that changes between left and right becomes 0 under AND.", "Right-shift both numbers until they match to find their common binary prefix.", "Left-shift back by the shift count."],
    whyItWorks: "Only the shared MSB prefix stays constant across every integer in [left, right].",
    commonMistake: ["Looping from left to right times out when the range spans billions."],
    edgeCases: ["left == right → returns left immediately"],
    followUps: [{ question: "Alternative trick?", answer: "While right > left: right &= (right - 1)." }],
    hints: ["Find the common binary prefix of left and right."],
  },
  inputFields: [
    { key: "left", label: "left", type: "number", placeholder: "5" },
    { key: "right", label: "right", type: "number", placeholder: "7" },
  ],
  validateInput: (input) => (Number(input.left) >= 0 && Number(input.right) >= Number(input.left) ? null : "Require 0 <= left <= right."),
  examples: [
    { name: "[5, 7]", inputLabel: "left=5, right=7", input: { left: 5, right: 7 }, expectedOutput: 4 },
    { name: "[0, 0]", inputLabel: "left=0, right=0", input: { left: 0, right: 0 }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "common-prefix",
      name: "Common Prefix Shift",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      intuition: ["Right-shift left and right until they share their prefix."],
      steps: ["While left < right: shift both right, shift++.", "Return left << shift."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["shift", "left", "right"],
      simulate: (input) => {
        let left = Number(input.left ?? 5);
        let right = Number(input.right ?? 7);
        let shift = 0;
        const sb = new StepBuilder();

        while (left < right) {
          left >>= 1;
          right >>= 1;
          shift++;
          sb.add({
            operation: `Shift #${shift}: ${left.toString(2)} vs ${right.toString(2)}`,
            javaLines: [5, 6, 7],
            pythonLines: [5, 6, 7],
            variables: { shift, left, right },
            dataStructures: { array: Array.from(left.toString(2).padStart(4, "0")), arrayLabel: "left (bin)" },
            explanation: `Shifted right → left=${left} (${left.toString(2)}), right=${right} (${right.toString(2)}).`,
            isIterationBoundary: true,
            dryRun: { shift, left: left.toString(2), right: right.toString(2) },
          });
        }

        const result = left << shift;
        sb.add({
          operation: `Return ${result}`,
          javaLines: [9],
          pythonLines: [8],
          variables: { shift, result },
          dataStructures: { array: Array.from(result.toString(2).padStart(4, "0")), arrayLabel: "common prefix" },
          explanation: `Common prefix ${left.toString(2)} << ${shift} = ${result}.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
