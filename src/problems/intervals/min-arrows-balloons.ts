import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int findMinArrowShots(int[][] points) {
        Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));
        int arrows = 1, end = points[0][1];
        for (int i = 1; i < points.length; i++) {
            if (points[i][0] > end) {
                arrows++;
                end = points[i][1];
            }
        }
        return arrows;
    }
}`;

const PYTHON = `class Solution:
    def findMinArrowShots(self, points: list[list[int]]) -> int:
        points.sort(key=lambda p: p[1])
        arrows, end = 1, points[0][1]
        for s, e in points[1:]:
            if s > end:
                arrows += 1
                end = e
        return arrows`;

export const minArrowsBalloonsProblem: ProblemDefinition = {
  id: 452,
  slug: "minimum-number-of-arrows-to-burst-balloons",
  title: "Minimum Number of Arrows to Burst Balloons",
  difficulty: "Medium",
  category: "intervals",
  pattern: "Greedy Sort by End",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0400-0499/0452.Minimum%20Number%20of%20Arrows%20to%20Burst%20Balloons" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/452/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-number-of-arrows-to-burst-balloons" },
  ],
  explanation: {
    problem: "Given horizontal balloon spans [xStart, xEnd], return the minimum number of vertical arrows needed to burst every balloon.",
    intuition: [
      "Sort balloons by end coordinate.",
      "Fire an arrow at the first balloon's end — it hits every balloon starting at or before that coordinate.",
      "Whenever a balloon starts strictly after the last arrow, shoot a new arrow at its end.",
    ],
    whyItWorks: "Always placing an arrow at the earliest remaining end coordinate maximizes overlap with later balloons.",
    commonMistake: ["Using (a[1] - b[1]) overflows for extreme integer coordinates; use Integer.compare."],
    edgeCases: ["Touching endpoints count as burst", "Extreme coordinates near INT_MIN / INT_MAX"],
    followUps: [{ question: "How does this relate to Non-overlapping Intervals?", answer: "It uses the exact same greedy end-sorting principle (LeetCode 435)." }],
    hints: ["Sort by end coordinate, not start."],
  },
  inputFields: [{ key: "points", label: "points (JSON 2D array)", type: "string", placeholder: "[[10,16],[2,8],[1,6],[7,12]]" }],
  validateInput: (input) => {
    const arr = Array.isArray(input.points) ? input.points : null;
    if (!arr || arr.length === 0) return "Provide at least one balloon [xStart, xEnd].";
    return null;
  },
  examples: [
    { name: "Two Arrows", inputLabel: "[[10,16],[2,8],[1,6],[7,12]]", input: { points: [[10, 16], [2, 8], [1, 6], [7, 12]] }, expectedOutput: 2 },
    { name: "Disjoint", inputLabel: "[[1,2],[3,4],[5,6],[7,8]]", input: { points: [[1, 2], [3, 4], [5, 6], [7, 8]] }, expectedOutput: 4 },
    { name: "All Overlap", inputLabel: "[[1,5],[2,6],[3,7]]", input: { points: [[1, 5], [2, 6], [3, 7]] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "greedy-end",
      name: "Greedy Sort by End",
      isOptimal: true,
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(1) extra",
      intuition: ["Sort by end and fire at each uncovered balloon's end."],
      steps: ["Sort by end.", "Fire arrow 1 at points[0][1].", "Fire a new arrow whenever points[i][0] > end."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "balloon", "end", "arrows"],
      simulate: (input) => {
        const raw = Array.isArray(input.points) ? input.points : [[10, 16], [2, 8], [1, 6], [7, 12]];
        const sorted = raw.map((x) => [Number(x[0]), Number(x[1])] as [number, number]).sort((a, b) => a[1] - b[1]);
        const sb = new StepBuilder();
        const domain: [number, number] = [
          Math.min(...sorted.map((x) => x[0])),
          Math.max(...sorted.map((x) => x[1])),
        ];

        let arrows = 1;
        let end = sorted[0][1];
        const arrowMarks: { x: number; label: string }[] = [{ x: end, label: `arrow #1 (${end})` }];
        const burst = new Set<number>([0]);

        sb.add({
          operation: `Sort & shoot arrow #1 at x=${end}`,
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { arrows, end, i: 0 },
          pointers: { i: 0 },
          dataStructures: {
            timeline: {
              title: "Balloons Sorted by End",
              domain,
              bars: sorted.map((iv, idx) => ({ id: `b-${idx}`, start: iv[0], end: iv[1], status: idx === 0 ? "burst" : "default" })),
              arrows: [...arrowMarks],
              formula: `shoot @ x = ${end}`,
            },
          },
          explanation: `Sort by end. Shoot arrow #1 at x = ${end} to burst balloon [${sorted[0][0]}, ${sorted[0][1]}].`,
          dryRun: { i: 0, balloon: `[${sorted[0][0]},${sorted[0][1]}]`, end, arrows },
        });

        for (let i = 1; i < sorted.length; i++) {
          const [s, e] = sorted[i];
          const needNew = s > end;
          if (needNew) {
            arrows++;
            end = e;
            arrowMarks.push({ x: end, label: `#${arrows} (${end})` });
          }
          burst.add(i);
          sb.add({
            operation: needNew ? `New arrow #${arrows} at x=${end}` : `Burst by arrow #${arrows}`,
            javaLines: needNew ? [6, 7, 8] : [6],
            pythonLines: needNew ? [6, 7, 8] : [6],
            variables: { i, start: s, end, arrows },
            pointers: { i },
            dataStructures: {
              timeline: {
                title: "Balloons & Fired Arrows",
                domain,
                bars: sorted.map((iv, idx) => ({
                  id: `b-${idx}`,
                  start: iv[0],
                  end: iv[1],
                  status: idx === i ? (needNew ? "active" : "burst") : burst.has(idx) ? "merged" : "default",
                })),
                arrows: [...arrowMarks],
                formula: needNew ? `${s} > prevEnd → shoot @ ${end}` : `${s} <= ${end} → burst!`,
              },
            },
            condition: `${s} > ${needNew ? arrowMarks[arrowMarks.length - 2].x : end}`,
            conditionResult: needNew,
            explanation: needNew
              ? `Balloon [${s}, ${e}] starts after previous arrow — shoot arrow #${arrows} at x = ${end}.`
              : `Balloon [${s}, ${e}] overlaps arrow #${arrows} at x = ${end} — already burst!`,
            isIterationBoundary: true,
            dryRun: { i, balloon: `[${s},${e}]`, end, arrows },
          });
        }

        sb.add({
          operation: "Return Arrow Count",
          javaLines: [11],
          pythonLines: [9],
          variables: { result: arrows },
          dataStructures: {
            timeline: {
              title: "All Balloons Burst",
              domain,
              bars: sorted.map((iv, idx) => ({ id: `b-${idx}`, start: iv[0], end: iv[1], status: "merged" })),
              arrows: [...arrowMarks],
              formula: `Total arrows = ${arrows}`,
            },
          },
          explanation: `All ${sorted.length} balloons burst with ${arrows} arrow(s).`,
          output: arrows,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
