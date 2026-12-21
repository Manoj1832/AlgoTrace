import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= (n - 1);
            count++;
        }
        return count;
    }
}`;

const PYTHON = `class Solution:
    def hammingWeight(self, n: int) -> int:
        count = 0
        while n:
            n &= n - 1
            count += 1
        return count`;

export const numberOf1BitsProblem: ProblemDefinition = {
  id: 191,
  slug: "number-of-1-bits",
  title: "Number of 1 Bits",
  difficulty: "Easy",
  category: "bit-manipulation",
  pattern: "Brian Kernighan Bit Clearing",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/number-of-1-bits/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/number-of-1-bits/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0191.Number%20of%201%20Bits" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/191/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/number-of-one-bits" },
  ],
  explanation: {
    problem: "Return the number of set bits (1s) in the binary representation of integer n.",
    intuition: ["n & (n - 1) clears the lowest set bit of n.", "Repeat until n == 0 and count iterations.", "Runs in O(number of 1s) instead of always 32 steps."],
    whyItWorks: "Subtracting 1 flips the lowest 1-bit to 0 and all trailing 0s to 1; AND-ing with n strips exactly that lowest 1-bit.",
    commonMistake: ["Using while (n > 0) fails in Java for negative signed ints (MSB = 1)."],
    edgeCases: ["n = 0 → 0", "Power of 2 → 1"],
    followUps: [{ question: "Java built-in?", answer: "Integer.bitCount(n)." }],
    hints: ["Each n &= (n - 1) removes one 1-bit."],
  },
  inputFields: [{ key: "n", label: "n", type: "number", placeholder: "11" }],
  validateInput: (input) => (Number.isInteger(Number(input.n)) && Number(input.n) >= 0 ? null : "Enter a non-negative integer."),
  examples: [
    { name: "11 (1011)", inputLabel: "n = 11", input: { n: 11 }, expectedOutput: 3 },
    { name: "128 (power of 2)", inputLabel: "n = 128", input: { n: 128 }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "kernighan",
      name: "Clear Lowest Set Bit",
      isOptimal: true,
      timeComplexity: "O(k set bits)",
      spaceComplexity: "O(1)",
      intuition: ["Loop n &= (n - 1) counting iterations."],
      steps: ["Init count = 0.", "While n != 0: clear lowest 1-bit and increment count."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["n (bin)", "n-1", "count"],
      simulate: (input) => {
        let n = Number(input.n ?? 11) >>> 0;
        let count = 0;
        const sb = new StepBuilder();
        const bits = (x: number) => Array.from((x >>> 0).toString(2).padStart(8, "0"));

        while (n !== 0) {
          const prev = n;
          n = (n & (n - 1)) >>> 0;
          count++;
          sb.add({
            operation: `Clear bit → count=${count}`,
            javaLines: [5, 6],
            pythonLines: [5, 6],
            variables: { prev: prev.toString(2), next: n.toString(2), count },
            dataStructures: { array: bits(n), arrayLabel: `n = ${n} (binary)` },
            explanation: `${prev.toString(2)} & ${(prev - 1).toString(2)} = ${n.toString(2)}. Set bits = ${count}.`,
            isIterationBoundary: true,
            dryRun: { "n (bin)": prev.toString(2), "n-1": (prev - 1).toString(2), count },
          });
        }

        sb.add({
          operation: `Return ${count}`,
          javaLines: [8],
          pythonLines: [7],
          variables: { result: count },
          dataStructures: { array: bits(0), arrayLabel: "n = 0" },
          explanation: `Total set bits: ${count}.`,
          output: count,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
