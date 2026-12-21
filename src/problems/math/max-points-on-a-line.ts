import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxPoints(int[][] points) {
        int n = points.length, best = 1;
        for (int i = 0; i < n; i++) {
            Map<String, Integer> map = new HashMap<>();
            for (int j = i + 1; j < n; j++) {
                int dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1];
                int g = gcd(dx, dy);
                String key = (dx / g) + "/" + (dy / g);
                best = Math.max(best, map.merge(key, 1, Integer::sum) + 1);
            }
        }
        return best;
    }
    private int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
}`;

const PYTHON = `class Solution:
    def maxPoints(self, points: list[list[int]]) -> int:
        best = 1
        for i, (x1, y1) in enumerate(points):
            slopes = Counter()
            for x2, y2 in points[i + 1:]:
                dx, dy = x2 - x1, y2 - y1
                g = math.gcd(dx, dy)
                slopes[(dx // g, dy // g)] += 1
                best = max(best, slopes[(dx // g, dy // g)] + 1)
        return best`;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export const maxPointsLineProblem: ProblemDefinition = {
  id: 149,
  slug: "max-points-on-a-line",
  title: "Max Points on a Line",
  difficulty: "Hard",
  category: "math",
  pattern: "Normalized GCD Slope Map",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/max-points-on-a-line/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/max-points-on-a-line/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0149.Max%20Points%20on%20a%20Line" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/149/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/max-points-on-a-line" },
  ],
  explanation: {
    problem: "Given points on a 2D plane, return the maximum number of points that lie on the same straight line.",
    intuition: ["Fix an anchor point i and compute slopes to every j > i.", "Normalize (dx, dy) by dividing both by gcd(dx, dy) to avoid floating-point errors.", "Group slopes in a HashMap and track max count + 1 (for the anchor)."],
    whyItWorks: "Reduced integer fractions represent exact slopes with zero rounding error, including vertical lines.",
    commonMistake: ["Using floating-point dy / dx fails on vertical lines and suffers precision collisions."],
    edgeCases: ["Single point → 1", "Vertical lines (dx = 0)"],
    followUps: [{ question: "Time complexity?", answer: "O(n²) with O(n) slope map per anchor." }],
    hints: ["Normalize each slope pair (dx, dy) using GCD."],
  },
  inputFields: [{ key: "points", label: "points (JSON 2D)", type: "string", placeholder: "[[1,1],[2,2],[3,3]]" }],
  validateInput: (input) => (Array.isArray(input.points) && input.points.length > 0 ? null : "Provide at least one point."),
  examples: [
    { name: "Collinear 3", inputLabel: "[[1,1],[2,2],[3,3]]", input: { points: [[1, 1], [2, 2], [3, 3]] }, expectedOutput: 3 },
    { name: "Max 4", inputLabel: "6 points", input: { points: [[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]] }, expectedOutput: 4 },
  ],
  approaches: [
    {
      id: "gcd-slope",
      name: "GCD Slope HashMap",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n)",
      intuition: ["Count exact reduced slopes from each anchor point."],
      steps: ["For each anchor i, create empty slope map.", "For j > i, reduce (dx, dy) by gcd.", "Update best = max(best, count + 1)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["anchor", "slope", "best"],
      simulate: (input) => {
        const pts = (Array.isArray(input.points) ? input.points : [[1, 1], [2, 2], [3, 3]]) as number[][];
        let best = 1;
        const sb = new StepBuilder();

        for (let i = 0; i < pts.length; i++) {
          const slopes: Record<string, number> = {};
          for (let j = i + 1; j < pts.length; j++) {
            let dx = pts[j][0] - pts[i][0];
            let dy = pts[j][1] - pts[i][1];
            const g = gcd(dx, dy) || 1;
            dx /= g; dy /= g;
            if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; }
            const key = `${dy}/${dx}`;
            slopes[key] = (slopes[key] ?? 0) + 1;
            best = Math.max(best, slopes[key] + 1);
          }
          if (Object.keys(slopes).length > 0) {
            sb.add({
              operation: `Anchor (${pts[i][0]},${pts[i][1]}) → best=${best}`,
              javaLines: [9, 10],
              pythonLines: [9, 10],
              variables: { i, best },
              dataStructures: { array: pts.map((p) => `(${p[0]},${p[1]})`), arrayLabel: "points", map: { ...slopes }, mapTitle: "slopes from anchor" },
              highlights: [{ target: "array", key: i, color: "purple", label: "anchor" }],
              explanation: `Grouped slopes from (${pts[i][0]}, ${pts[i][1]}). Best collinear count = ${best}.`,
              isIterationBoundary: true,
              dryRun: { anchor: `(${pts[i][0]},${pts[i][1]})`, slope: Object.keys(slopes)[0], best },
            });
          }
        }

        sb.add({
          operation: `Return ${best}`,
          javaLines: [13],
          pythonLines: [11],
          variables: { result: best },
          dataStructures: { array: pts.map((p) => `(${p[0]},${p[1]})`), arrayLabel: "points" },
          explanation: `Maximum collinear points: ${best}.`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
