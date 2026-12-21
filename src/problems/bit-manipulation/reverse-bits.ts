import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int reverseBits(int n) {
        int res = 0;
        for (int i = 0; i < 32; i++) {
            res = (res << 1) | (n & 1);
            n >>>= 1;
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def reverseBits(self, n: int) -> int:
        res = 0
        for _ in range(32):
            res = (res << 1) | (n & 1)
            n >>= 1
        return res`;

export const reverseBitsProblem: ProblemDefinition = {
  id: 190,
  slug: "reverse-bits",
  title: "Reverse Bits",
  difficulty: "Easy",
  category: "bit-manipulation",
  pattern: "Shift-and-Build 32 Bits",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/reverse-bits/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/reverse-bits/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0190.Reverse%20Bits" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/190/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/reverse-bits" },
  ],
  explanation: {
    problem: "Reverse the bits of a given 32-bit unsigned integer.",
    intuition: ["Loop exactly 32 times to preserve leading zeros.", "Shift res left and append the lowest bit (n & 1).", "Unsigned right-shift n (>>>= 1 in Java)."],
    whyItWorks: "Extracting bits from LSB to MSB and pushing them onto res reverses all 32 positions.",
    commonMistake: ["Using signed >>= 1 in Java sign-extends negative numbers with 1s."],
    edgeCases: ["Must run all 32 iterations even after n becomes 0"],
    followUps: [{ question: "Called many times?", answer: "Precompute a 256-entry lookup table and reverse 4 bytes." }],
    hints: ["Use res = (res << 1) | (n & 1) for 32 steps."],
  },
  inputFields: [{ key: "n", label: "n (uint32)", type: "number", placeholder: "43261596" }],
  validateInput: (input) => (!Number.isNaN(Number(input.n)) ? null : "Enter a valid integer."),
  examples: [
    { name: "Example 1", inputLabel: "n = 43261596", input: { n: 43261596 }, expectedOutput: 964176192 },
  ],
  approaches: [
    {
      id: "shift-build",
      name: "32-Bit Shift Loop",
      isOptimal: true,
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      intuition: ["Extract n's lowest bit and shift it into res 32 times."],
      steps: ["Loop i = 0..31.", "res = (res << 1) | (n & 1).", "n >>>= 1."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "bit", "res (hex)"],
      simulate: (input) => {
        let n = Number(input.n ?? 43261596) >>> 0;
        let res = 0;
        const sb = new StepBuilder();

        for (let i = 0; i < 32; i++) {
          const bit = n & 1;
          res = ((res << 1) | bit) >>> 0;
          n = n >>> 1;
          if (i < 6 || i >= 29 || bit === 1 && i % 4 === 0) {
            sb.add({
              operation: `i=${i}: append bit ${bit}`,
              javaLines: [5, 6],
              pythonLines: [5, 6],
              variables: { i, bit, resHex: `0x${res.toString(16)}` },
              dataStructures: { array: Array.from(res.toString(2).padStart(8, "0")).slice(-8), arrayLabel: "res (low bits)" },
              explanation: `Bit ${i}: pulled ${bit}, shifted into res.`,
              isIterationBoundary: true,
              dryRun: { i, bit, "res (hex)": `0x${res.toString(16)}` },
            });
          }
        }

        sb.add({
          operation: `Return ${res}`,
          javaLines: [8],
          pythonLines: [7],
          variables: { result: res },
          dataStructures: { array: Array.from(res.toString(2).padStart(8, "0")).slice(-8), arrayLabel: "reversed" },
          explanation: `Reversed 32-bit unsigned result: ${res}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
