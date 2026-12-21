import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public double myPow(double x, int n) {
        long exp = n;
        if (exp < 0) { x = 1.0 / x; exp = -exp; }
        double res = 1.0;
        while (exp > 0) {
            if ((exp & 1) == 1) res *= x;
            x *= x;
            exp >>= 1;
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def myPow(self, x: float, n: int) -> float:
        if n < 0: x, n = 1.0 / x, -n
        res = 1.0
        while n > 0:
            if n & 1: res *= x
            x *= x
            n >>= 1
        return res`;

export const powXNProblem: ProblemDefinition = {
  id: 50,
  slug: "powx-n",
  title: "Pow(x, n)",
  difficulty: "Medium",
  category: "math",
  pattern: "Binary Exponentiation",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/powx-n/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/powx-n/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0050.Pow%28x%2C%20n%29" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/50/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/pow-x-n" },
  ],
  explanation: {
    problem: "Compute x raised to the power n (xⁿ) in O(log |n|) time.",
    intuition: ["Convert negative exponents using x = 1/x and exp = -exp (as long to handle INT_MIN).", "Inspect the lowest bit of exp: if odd, multiply res *= x.", "Square x and halve exp each iteration."],
    whyItWorks: "Binary decomposition of n computes xⁿ in at most log2(|n|) multiplications.",
    commonMistake: ["Negating n = Integer.MIN_VALUE as 32-bit int overflows; widen to long first."],
    edgeCases: ["n = 0 → 1", "Negative n takes reciprocal"],
    followUps: [{ question: "Time complexity?", answer: "O(log |n|)." }],
    hints: ["Square base x every step and multiply into res when exp is odd."],
  },
  inputFields: [
    { key: "x", label: "x", type: "number", placeholder: "2" },
    { key: "n", label: "n", type: "number", placeholder: "10" },
  ],
  validateInput: (input) => (!Number.isNaN(Number(input.x)) && Number.isInteger(Number(input.n)) ? null : "Provide valid x and integer n."),
  examples: [
    { name: "2^10", inputLabel: "x=2, n=10", input: { x: 2, n: 10 }, expectedOutput: 1024 },
    { name: "2^-2", inputLabel: "x=2, n=-2", input: { x: 2, n: -2 }, expectedOutput: 0.25 },
  ],
  approaches: [
    {
      id: "binary-exp",
      name: "Binary Exponentiation",
      isOptimal: true,
      timeComplexity: "O(log |n|)",
      spaceComplexity: "O(1)",
      intuition: ["Square base and multiply on set bits of exp."],
      steps: ["Handle negative exp via reciprocal.", "While exp > 0: multiply res if odd, square x, shift exp."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["exp", "odd?", "base", "res"],
      simulate: (input) => {
        let x = Number(input.x ?? 2);
        let exp = Number(input.n ?? 10);
        if (exp < 0) { x = 1 / x; exp = -exp; }
        let res = 1;
        const sb = new StepBuilder();

        while (exp > 0) {
          const odd = (exp & 1) === 1;
          if (odd) res *= x;
          sb.add({
            operation: odd ? `Odd exp=${exp}: res *= ${x}` : `Even exp=${exp}: square`,
            javaLines: [7, 8, 9],
            pythonLines: [6, 7, 8],
            variables: { exp, odd, base: x, res },
            dataStructures: { array: Array.from(exp.toString(2)), arrayLabel: `exp = ${exp} (bin)` },
            explanation: odd ? `exp is odd → res=${res}, then square base.` : `exp is even → square base to ${x * x}.`,
            isIterationBoundary: true,
            dryRun: { exp, "odd?": odd ? "yes" : "no", base: x, res },
          });
          x *= x;
          exp = Math.floor(exp / 2);
        }

        sb.add({
          operation: `Return ${res}`,
          javaLines: [11],
          pythonLines: [9],
          variables: { result: res },
          dataStructures: { array: [res], arrayLabel: "result" },
          explanation: `Computed result = ${res}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
