import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] res = new int[digits.length + 1];
        res[0] = 1;
        return res;
    }
}`;

const PYTHON = `class Solution:
    def plusOne(self, digits: list[int]) -> list[int]:
        for i in range(len(digits) - 1, -1, -1):
            if digits[i] < 9:
                digits[i] += 1
                return digits
            digits[i] = 0
        return [1] + digits`;

export const plusOneProblem: ProblemDefinition = {
  id: 66,
  slug: "plus-one",
  title: "Plus One",
  difficulty: "Easy",
  category: "math",
  pattern: "Right-to-Left Carry Propagation",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/plus-one/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/plus-one/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0066.Plus%20One" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/66/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/plus-one" },
  ],
  explanation: {
    problem: "Increment a large integer represented as an array of decimal digits and return the resulting array.",
    intuition: ["Walk from the rightmost digit toward the left.", "First digit < 9 increments and returns immediately.", "Every 9 turns into 0 and carries left; if all were 9, prepend 1."],
    whyItWorks: "Adding 1 only ripples through trailing 9s.",
    commonMistake: ["Forgetting to handle all-9s input like [9, 9] → [1, 0, 0]."],
    edgeCases: ["[9,9,9] → [1,0,0,0]", "[1,2,3] → [1,2,4]"],
    followUps: [{ question: "Why not convert to integer?", answer: "Arrays can have up to 100 digits, overflowing 64-bit longs." }],
    hints: ["Loop from right to left; stop at the first digit < 9."],
  },
  inputFields: [{ key: "digits", label: "digits", type: "number-array", placeholder: "9, 9, 9" }],
  validateInput: (input) => (Array.isArray(input.digits) && input.digits.length > 0 ? null : "Provide a non-empty digits array."),
  examples: [
    { name: "Simple", inputLabel: "[1,2,3]", input: { digits: [1, 2, 3] }, expectedOutput: [1, 2, 4] },
    { name: "All Nines", inputLabel: "[9,9]", input: { digits: [9, 9] }, expectedOutput: [1, 0, 0] },
  ],
  approaches: [
    {
      id: "carry",
      name: "Carry Propagation",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1) extra",
      intuition: ["Ripple carry left through trailing 9s."],
      steps: ["Loop i from end to 0.", "If digits[i] < 9, increment and return.", "Else set to 0.", "Prepend 1 if loop finishes."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "digit", "action"],
      simulate: (input) => {
        const digits = (Array.isArray(input.digits) ? input.digits : [1, 2, 3]).map(Number);
        const sb = new StepBuilder();

        for (let i = digits.length - 1; i >= 0; i--) {
          if (digits[i] < 9) {
            digits[i]++;
            sb.add({
              operation: `Increment index ${i} → return`,
              javaLines: [5, 6],
              pythonLines: [5, 6],
              variables: { i, result: [...digits] },
              pointers: { i },
              dataStructures: { array: [...digits], arrayLabel: "digits", ans: [...digits] },
              highlights: [{ target: "array", key: i, color: "green", label: String(digits[i]) }],
              explanation: `Digit < 9: incremented to ${digits[i]}, no further carry — return.`,
              output: [...digits],
              isOutputStep: true,
              dryRun: { i, digit: digits[i], action: "inc & return" },
            });
            return sb.build();
          }
          digits[i] = 0;
          sb.add({
            operation: `9 → 0, carry left`,
            javaLines: [8],
            pythonLines: [7],
            variables: { i, carry: 1 },
            pointers: { i },
            dataStructures: { array: [...digits], arrayLabel: "digits" },
            highlights: [{ target: "array", key: i, color: "orange", label: "0" }],
            explanation: `Digit was 9: set digits[${i}] = 0 and carry 1 left.`,
            isIterationBoundary: true,
            dryRun: { i, digit: 9, action: "→ 0, carry" },
          });
        }

        const res = [1, ...digits];
        sb.add({
          operation: "Prepend leading 1",
          javaLines: [10, 11, 12],
          pythonLines: [8],
          variables: { result: res },
          dataStructures: { array: res, arrayLabel: "digits", ans: res },
          highlights: [{ target: "array", key: 0, color: "green", label: "1" }],
          explanation: "All digits were 9 — allocate leading 1 and return.",
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
