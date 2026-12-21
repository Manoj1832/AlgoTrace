import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int mySqrt(int x) {
        if (x < 2) return x;
        int l = 1, r = x / 2, ans = 0;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            long sq = (long) mid * mid;
            if (sq == x) return mid;
            if (sq < x) { ans = mid; l = mid + 1; }
            else r = mid - 1;
        }
        return ans;
    }
}`;

const PYTHON = `class Solution:
    def mySqrt(self, x: int) -> int:
        if x < 2: return x
        l, r, ans = 1, x // 2, 0
        while l <= r:
            mid = (l + r) // 2
            if mid * mid == x: return mid
            if mid * mid < x: ans, l = mid, mid + 1
            else: r = mid - 1
        return ans`;

export const sqrtXProblem: ProblemDefinition = {
  id: 69,
  slug: "sqrtx",
  title: "Sqrt(x)",
  difficulty: "Easy",
  category: "math",
  pattern: "Binary Search on Answer",
  visualizer: "binary-search",
  leetcodeUrl: "https://leetcode.com/problems/sqrtx/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/sqrtx/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0069.Sqrt%28x%29" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/69/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/sqrtx" },
  ],
  explanation: {
    problem: "Return the integer square root of non-negative x rounded down to the nearest integer.",
    intuition: ["Binary search candidate mid in [1, x / 2].", "Use 64-bit long (mid * mid) to prevent overflow in Java.", "Save mid as ans whenever mid² < x."],
    whyItWorks: "Square values increase monotonically, so binary search finds the largest mid with mid² <= x.",
    commonMistake: ["Computing mid * mid as 32-bit int overflows for large x."],
    edgeCases: ["x = 0 → 0", "x = 1 → 1", "x = 8 → 2"],
    followUps: [{ question: "Alternative method?", answer: "Newton's method: r = (r + x / r) / 2." }],
    hints: ["Binary search [1, x // 2] for the largest mid with mid * mid <= x."],
  },
  inputFields: [{ key: "x", label: "x", type: "number", placeholder: "8" }],
  validateInput: (input) => (Number.isInteger(Number(input.x)) && Number(input.x) >= 0 ? null : "Enter a non-negative integer."),
  examples: [
    { name: "Non-perfect (8)", inputLabel: "x = 8", input: { x: 8 }, expectedOutput: 2 },
    { name: "Perfect (16)", inputLabel: "x = 16", input: { x: 16 }, expectedOutput: 4 },
  ],
  approaches: [
    {
      id: "bs-sqrt",
      name: "Binary Search",
      isOptimal: true,
      timeComplexity: "O(log x)",
      spaceComplexity: "O(1)",
      intuition: ["Search candidate roots in [1, x / 2]."],
      steps: ["Handle x < 2.", "Binary search mid² vs x.", "Record floor candidate when mid² < x."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "mid", "mid²"],
      simulate: (input) => {
        const x = Number(input.x ?? 8);
        const sb = new StepBuilder();
        if (x < 2) {
          sb.add({
            operation: `Base case → ${x}`,
            javaLines: [3],
            pythonLines: [3],
            variables: { x, result: x },
            dataStructures: { array: [x], arrayLabel: "result" },
            explanation: `For x = ${x}, sqrt(x) = ${x}.`,
            output: x,
            isOutputStep: true,
          });
          return sb.build();
        }
        let l = 1, r = Math.floor(x / 2), ans = 0;
        while (l <= r) {
          const mid = l + Math.floor((r - l) / 2);
          const sq = mid * mid;
          if (sq === x) {
            sb.add({
              operation: `Exact root: ${mid}`,
              javaLines: [8],
              pythonLines: [7],
              variables: { l, r, mid, sq, result: mid },
              dataStructures: { array: [l, mid, r], arrayLabel: "[l, mid, r]" },
              explanation: `${mid}² = ${sq} == ${x} — return ${mid}.`,
              output: mid,
              isOutputStep: true,
              dryRun: { l, r, mid, "mid²": sq },
            });
            return sb.build();
          }
          if (sq < x) { ans = mid; l = mid + 1; }
          else r = mid - 1;
          sb.add({
            operation: `${mid}²=${sq} ${sq < x ? "<" : ">"} ${x}`,
            javaLines: sq < x ? [9] : [10],
            pythonLines: sq < x ? [8] : [9],
            variables: { l, r, mid, sq, ans },
            dataStructures: { array: [l, mid, r], arrayLabel: "[l, mid, r]" },
            explanation: sq < x ? `Too small: save ans=${ans}, search right.` : `Too large: search left.`,
            isIterationBoundary: true,
            dryRun: { l, r, mid, "mid²": sq },
          });
        }
        sb.add({
          operation: `Return floor ${ans}`,
          javaLines: [12],
          pythonLines: [10],
          variables: { result: ans },
          dataStructures: { array: [ans], arrayLabel: "floor sqrt" },
          explanation: `floor(sqrt(${x})) = ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
