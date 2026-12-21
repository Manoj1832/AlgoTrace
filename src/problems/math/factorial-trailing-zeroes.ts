import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int trailingZeroes(int n) {
        int count = 0;
        while (n > 0) {
            n /= 5;
            count += n;
        }
        return count;
    }
}`;

const PYTHON = `class Solution:
    def trailingZeroes(self, n: int) -> int:
        count = 0
        while n > 0:
            n //= 5
            count += n
        return count`;

export const trailingZeroesProblem: ProblemDefinition = {
  id: 172,
  slug: "factorial-trailing-zeroes",
  title: "Factorial Trailing Zeroes",
  difficulty: "Medium",
  category: "math",
  pattern: "Count Factors of 5",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/factorial-trailing-zeroes/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/factorial-trailing-zeroes/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0172.Factorial%20Trailing%20Zeroes" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/172/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/factorial-trailing-zeroes" },
  ],
  explanation: {
    problem: "Return the number of trailing zeroes in n! without computing the factorial.",
    intuition: ["Each trailing zero comes from a factor pair 2 × 5.", "Factors of 2 always outnumber factors of 5, so count factors of 5.", "Sum floor(n/5) + floor(n/25) + floor(n/125) + ..."],
    whyItWorks: "Dividing n repeatedly by 5 counts numbers divisible by 5, 25, 125, etc. in O(log5 n).",
    commonMistake: ["Returning only n / 5 misses extra factors contributed by 25, 125, ..."],
    edgeCases: ["n = 0 → 0", "n = 25 → 6 (5 + 1)"],
    followUps: [{ question: "Why not compute n! first?", answer: "n! grows astronomically and overflows immediately." }],
    hints: ["Count powers of 5 by dividing n by 5 repeatedly."],
  },
  inputFields: [{ key: "n", label: "n", type: "number", placeholder: "25" }],
  validateInput: (input) => (Number.isInteger(Number(input.n)) && Number(input.n) >= 0 ? null : "Enter a non-negative integer."),
  examples: [
    { name: "n = 25", inputLabel: "n = 25", input: { n: 25 }, expectedOutput: 6 },
    { name: "n = 5", inputLabel: "n = 5", input: { n: 5 }, expectedOutput: 1 },
    { name: "n = 0", inputLabel: "n = 0", input: { n: 0 }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "factors-of-5",
      name: "Count Powers of 5",
      isOptimal: true,
      timeComplexity: "O(log5 n)",
      spaceComplexity: "O(1)",
      intuition: ["Repeatedly divide n by 5 and accumulate."],
      steps: ["Init count = 0.", "While n > 0: n /= 5, count += n.", "Return count."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pow5", "added", "count"],
      simulate: (input) => {
        let n = Number(input.n ?? 25);
        let count = 0;
        let p = 5;
        const contribs: number[] = [];
        const sb = new StepBuilder();

        while (n > 0) {
          n = Math.floor(n / 5);
          count += n;
          contribs.push(n);
          sb.add({
            operation: `÷5 → +${n} (total ${count})`,
            javaLines: [5, 6],
            pythonLines: [5, 6],
            variables: { n, pow5: p, added: n, count },
            dataStructures: { array: [...contribs], arrayLabel: "factors per 5^k" },
            explanation: `Multiples of ${p} contribute ${n} factor(s) of 5. Running total = ${count}.`,
            isIterationBoundary: true,
            dryRun: { pow5: p, added: n, count },
          });
          p *= 5;
        }

        sb.add({
          operation: `Return ${count}`,
          javaLines: [8],
          pythonLines: [7],
          variables: { result: count },
          dataStructures: { array: contribs.length ? contribs : [0], arrayLabel: "factors per 5^k" },
          explanation: `Trailing zeroes count = ${count}.`,
          output: count,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
