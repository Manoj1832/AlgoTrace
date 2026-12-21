import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        int[] c = new int[n];
        Arrays.fill(c, 1);
        for (int i = 1; i < n; i++)
            if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
        for (int i = n - 2; i >= 0; i--)
            if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        int sum = 0;
        for (int x : c) sum += x;
        return sum;
    }
}`;

const PYTHON = `class Solution:
    def candy(self, ratings: list[int]) -> int:
        n = len(ratings)
        c = [1] * n
        for i in range(1, n):
            if ratings[i] > ratings[i - 1]: c[i] = c[i - 1] + 1
        for i in range(n - 2, -1, -1):
            if ratings[i] > ratings[i + 1]: c[i] = max(c[i], c[i + 1] + 1)
        return sum(c)`;

export const candyProblem: ProblemDefinition = {
  id: 135,
  slug: "candy",
  title: "Candy",
  difficulty: "Hard",
  category: "array-string",
  pattern: "Two-Pass Greedy Slope",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/candy/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/candy/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0135.Candy" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/135/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/candy" },
  ],
  explanation: {
    problem: "Distribute minimum candies so every child gets >= 1 and strictly higher-rated children get more than their immediate neighbors.",
    intuition: ["Start everyone with 1 candy.", "Left→right pass satisfies every left neighbor constraint.", "Right→left pass takes max(c[i], c[i+1] + 1) to satisfy right neighbors without breaking left."],
    whyItWorks: "Taking max preserves the left pass guarantee while minimizing increments needed for the right pass.",
    commonMistake: ["Overwriting c[i] = c[i+1] + 1 without max() breaks peaks coming from the left."],
    edgeCases: ["Equal adjacent ratings do not require extra candies"],
    followUps: [{ question: "O(1) space?", answer: "Track increasing/decreasing slope lengths in a single pass." }],
    hints: ["Do one left-to-right pass and one right-to-left pass with max()."],
  },
  inputFields: [{ key: "ratings", label: "ratings", type: "number-array", placeholder: "1, 0, 2" }],
  validateInput: (input) => (Array.isArray(input.ratings) && input.ratings.length > 0 ? null : "Provide ratings."),
  examples: [
    { name: "[1,0,2]", inputLabel: "[1,0,2]", input: { ratings: [1, 0, 2] }, expectedOutput: 5 },
    { name: "[1,2,2]", inputLabel: "[1,2,2]", input: { ratings: [1, 2, 2] }, expectedOutput: 4 },
  ],
  approaches: [
    {
      id: "two-pass",
      name: "Two-Pass Greedy",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Satisfy left slopes L→R, then right slopes R→L using max()."],
      steps: ["Fill candy[] with 1.", "L→R: if r[i] > r[i-1], c[i] = c[i-1]+1.", "R→L: if r[i] > r[i+1], c[i] = max(c[i], c[i+1]+1).", "Return sum(c)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pass", "i", "candies"],
      simulate: (input) => {
        const ratings = (Array.isArray(input.ratings) ? input.ratings : [1, 0, 2]).map(Number);
        const n = ratings.length;
        const c = Array(n).fill(1);
        const sb = new StepBuilder();

        sb.add({
          operation: "Init candies = [1, 1, ...]",
          javaLines: [4, 5],
          pythonLines: [4],
          variables: { ratings, candies: [...c] },
          dataStructures: { array: [...c], arrayLabel: "candies (init)" },
          explanation: "Every child starts with at least 1 candy.",
          dryRun: { pass: "init", i: "-", candies: JSON.stringify(c) },
        });
        for (let i = 1; i < n; i++) {
          const bump = ratings[i] > ratings[i - 1];
          if (bump) c[i] = c[i - 1] + 1;
          sb.add({
            operation: `L→R i=${i}: ${ratings[i]} ${bump ? ">" : "≤"} ${ratings[i - 1]}`,
            javaLines: [7],
            pythonLines: [6],
            variables: { i, rating: ratings[i], prevRating: ratings[i - 1], candy: c[i] },
            pointers: { i },
            dataStructures: { array: [...c], arrayLabel: "candies (L→R)" },
            highlights: [{ target: "array", key: i, color: bump ? "orange" : "blue" }],
            explanation: bump ? `Higher rating than left → set candies[${i}] = ${c[i]}.` : `Not higher than left → keep ${c[i]}.`,
            isIterationBoundary: true,
            dryRun: { pass: "L→R", i: String(i), candies: JSON.stringify(c) },
          });
        }

        for (let i = n - 2; i >= 0; i--) {
          const bump = ratings[i] > ratings[i + 1] && c[i + 1] + 1 > c[i];
          if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
          sb.add({
            operation: `R→L i=${i}: ${ratings[i]} vs ${ratings[i + 1]}`,
            javaLines: [9],
            pythonLines: [8],
            variables: { i, rating: ratings[i], nextRating: ratings[i + 1], candy: c[i] },
            pointers: { i },
            dataStructures: { array: [...c], arrayLabel: "candies (R→L)" },
            highlights: [{ target: "array", key: i, color: bump ? "green" : "blue" }],
            explanation: bump ? `Higher than right → bump candies[${i}] to ${c[i]}.` : `Already satisfies right neighbor (${c[i]}).`,
            isIterationBoundary: true,
            dryRun: { pass: "R→L", i: String(i), candies: JSON.stringify(c) },
          });
        }
        const sum = c.reduce((a, b) => a + b, 0);
        sb.add({
          operation: `Return sum = ${sum}`,
          javaLines: [11],
          pythonLines: [9],
          variables: { result: sum },
          dataStructures: { array: [...c], arrayLabel: "final candies" },
          highlights: c.map((_, i) => ({ target: "array" as const, key: i, color: "green" as const })),
          explanation: `Final allocation [${c.join(", ")}], total = ${sum}.`,
          output: sum,
          isOutputStep: true,
          dryRun: { pass: "done", i: "-", candies: JSON.stringify(c) },
        });
        return sb.build();
      },
    },
  ],
};
