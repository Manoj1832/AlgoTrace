import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isHappy(int n) {
        Set<Integer> seen = new HashSet<>();
        while (n != 1 && seen.add(n)) {
            int sum = 0;
            while (n > 0) {
                int d = n % 10;
                sum += d * d;
                n /= 10;
            }
            n = sum;
        }
        return n == 1;
    }
}`;

const PYTHON = `class Solution:
    def isHappy(self, n: int) -> bool:
        seen: set[int] = set()
        while n != 1 and n not in seen:
            seen.add(n)
            n = sum(int(d) ** 2 for d in str(n))
        return n == 1`;

const sumSq = (n: number) => {
  let s = 0;
  let x = n;
  while (x > 0) {
    const d = x % 10;
    s += d * d;
    x = Math.floor(x / 10);
  }
  return s;
};

export const happyNumberProblem: ProblemDefinition = {
  id: 202,
  slug: "happy-number",
  title: "Happy Number",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Cycle Detection HashSet",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/happy-number/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/happy-number/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0202.Happy%20Number" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/202/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/non-cyclical-number" },
  ],
  explanation: {
    problem: "Repeatedly replace n with the sum of the squares of its digits. Return true if it reaches 1, or false if it enters a cycle.",
    intuition: ["Every step transforms n to sum(digit²).", "If a number repeats in seen, it is trapped in a cycle forever.", "Stop at 1 (happy) or on the first repeat (unhappy)."],
    whyItWorks: "The sequence of digit-square sums is bounded, so by pigeonhole principle it must either reach 1 or repeat.",
    commonMistake: ["Not tracking visited numbers causes an infinite loop on inputs like n = 2."],
    edgeCases: ["n = 1 → true immediately", "n = 2 loops through 4 → 16 → 37 → ... → 4"],
    followUps: [{ question: "Solve in O(1) space?", answer: "Use Floyd's slow/fast cycle detection pointers." }],
    hints: ["Keep a Set of previously visited numbers to detect cycles."],
  },
  inputFields: [{ key: "n", label: "n", type: "number", placeholder: "19" }],
  validateInput: (input) => (Number.isInteger(Number(input.n)) && Number(input.n) > 0 ? null : "Enter a positive integer."),
  examples: [
    { name: "Happy (19)", inputLabel: "n = 19", input: { n: 19 }, expectedOutput: true },
    { name: "Cycle (2)", inputLabel: "n = 2", input: { n: 2 }, expectedOutput: false },
    { name: "One", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: true },
  ],
  approaches: [
    {
      id: "hashset-cycle",
      name: "Visited Set",
      isOptimal: true,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(log n)",
      intuition: ["Detect cycles by recording every intermediate sum."],
      steps: ["Loop while n != 1 and n not in seen.", "Add n to seen.", "Replace n with sum of squared digits."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["n", "next", "seen?"],
      simulate: (input) => {
        let n = Number(input.n ?? 19);
        const seen = new Set<number>();
        const seq: number[] = [n];
        const sb = new StepBuilder();

        while (n !== 1 && !seen.has(n)) {
          seen.add(n);
          const next = sumSq(n);
          seq.push(next);
          const mapObj: Record<string, string> = {};
          seen.forEach((v) => { mapObj[String(v)] = "visited"; });
          sb.add({
            operation: `${n} → ${next}`,
            javaLines: [4, 7, 8, 9, 11],
            pythonLines: [4, 5, 6],
            variables: { n, next, visited: seen.size },
            dataStructures: { array: [...seq], arrayLabel: "sequence", map: mapObj, mapTitle: "seen set" },
            highlights: [{ target: "array", key: seq.length - 1, color: next === 1 ? "green" : "blue", label: String(next) }],
            explanation: `Digit-square sum of ${n} = ${next}.`,
            isIterationBoundary: true,
            dryRun: { n, next, "seen?": seen.has(next) ? "CYCLE" : "no" },
          });
          n = next;
        }

        const happy = n === 1;
        sb.add({
          operation: happy ? "Reached 1!" : `Cycle at ${n}`,
          javaLines: [13],
          pythonLines: [7],
          variables: { n, result: happy },
          dataStructures: { array: [...seq], arrayLabel: "sequence" },
          highlights: [{ target: "array", key: seq.length - 1, color: happy ? "green" : "red", label: happy ? "happy" : "cycle" }],
          explanation: happy ? "Reached 1 — happy number!" : `${n} already visited — infinite cycle, return false.`,
          output: happy,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
