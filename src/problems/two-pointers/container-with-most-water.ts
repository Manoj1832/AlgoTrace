import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            int area = Math.min(height[l], height[r]) * (r - l);
            best = Math.max(best, area);
            if (height[l] < height[r]) l++;
            else r--;
        }
        return best;
    }
}`;

const PYTHON = `class Solution:
    def maxArea(self, height: list[int]) -> int:
        l, r, best = 0, len(height) - 1, 0
        while l < r:
            area = min(height[l], height[r]) * (r - l)
            best = max(best, area)
            if height[l] < height[r]:
                l += 1
            else:
                r -= 1
        return best`;

export const containerMostWaterProblem: ProblemDefinition = {
  id: 11,
  slug: "container-with-most-water",
  title: "Container With Most Water",
  difficulty: "Medium",
  category: "two-pointers",
  pattern: "Shrink Shorter Wall",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/container-with-most-water/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/container-with-most-water/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0011.Container%20With%20Most%20Water" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/11/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/max-water-container" },
  ],
  explanation: {
    problem:
      "Choose two vertical lines l and r that form the container holding the most water: min(height[l], height[r]) * (r - l).",
    intuition: [
      "Start with the widest container (l = 0, r = n - 1).",
      "Compute area = min(h[l], h[r]) * (r - l) and update best.",
      "Move the shorter wall inward — moving the taller wall can only shrink area.",
    ],
    whyItWorks:
      "Area is capped by the shorter wall; shrinking the taller wall reduces width without ever increasing water height.",
    commonMistake: [
      "Moving the taller wall instead of the shorter wall.",
    ],
    edgeCases: [
      "Only 2 walls",
      "All heights equal",
    ],
    followUps: [
      {
        question: "How does this differ from Trapping Rain Water?",
        answer: "Container picks 2 walls only; Trapping Rain Water sums water above every bar.",
      },
    ],
    hints: [
      "Move the pointer pointing to the shorter line.",
    ],
  },
  inputFields: [
    { key: "height", label: "height", type: "number-array", placeholder: "[1, 8, 6, 2, 5, 4, 8, 3, 7]" },
  ],
  validateInput: (input) => {
    const h = input.height as number[];
    if (!Array.isArray(h) || h.length < 2) return "Enter at least 2 wall heights.";
    if (h.some((x) => x < 0)) return "Heights must be >= 0.";
    if (h.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Max 49", inputLabel: "[1,8,6,2,5,4,8,3,7]", input: { height: [1, 8, 6, 2, 5, 4, 8, 3, 7] }, expectedOutput: 49 },
    { name: "Two Walls", inputLabel: "[1,1]", input: { height: [1, 1] }, expectedOutput: 1 },
    { name: "Tall Center", inputLabel: "[4,3,2,1,4]", input: { height: [4, 3, 2, 1, 4] }, expectedOutput: 16 },
  ],
  approaches: [
    {
      id: "two-pointers",
      name: "Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Compute area between l and r.",
        "Move the shorter wall inward to seek taller height.",
      ],
      steps: [
        "Set l = 0, r = n - 1, best = 0.",
        "Compute area = min(h[l], h[r]) * (r - l).",
        "Update best = max(best, area).",
        "If h[l] < h[r], l++; else r--.",
        "Return best.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "minH", "width", "area", "best"],
      simulate: (input) => {
        const height = (input.height as number[]) ?? [];
        const sb = new StepBuilder();
        let l = 0;
        let r = height.length - 1;
        let best = 0;
        let bestL = 0;
        let bestR = r;

        while (l < r) {
          const minH = Math.min(height[l], height[r]);
          const width = r - l;
          const area = minH * width;
          const improved = area > best;
          if (improved) {
            best = area;
            bestL = l;
            bestR = r;
          }
          const moveL = height[l] < height[r];
          const formula = `min(${height[l]}, ${height[r]}) × (${r} - ${l}) = ${minH} × ${width} = ${area}`;

          sb.add({
            operation: improved ? `New Max Area = ${best}` : `Check Area = ${area}`,
            javaLines: moveL ? [5, 6, 7] : [5, 6, 8],
            pythonLines: moveL ? [5, 6, 7, 8] : [5, 6, 9, 10],
            variables: { l, r, minH, width, area, best },
            dataStructures: {
              waterBars: {
                heights: height,
                container: { l, r, level: minH },
                l,
                r,
                formula,
                title: "Container With Most Water",
                metricLabel: "best",
                metricValue: best,
              },
              ans: best,
            },
            condition: moveL ? `h[${l}] < h[${r}]` : `h[${l}] >= h[${r}]`,
            conditionResult: moveL,
            explanation: `${formula}. Move ${moveL ? "l right" : "r left"} (shorter wall).`,
            isIterationBoundary: true,
            dryRun: { l, r, minH, width, area, best },
          });

          if (moveL) l++;
          else r--;
        }

        sb.add({
          operation: "Return Max Area",
          javaLines: [10],
          pythonLines: [11],
          variables: { best, walls: `[${bestL}, ${bestR}]` },
          dataStructures: {
            waterBars: {
              heights: height,
              container: { l: bestL, r: bestR, level: Math.min(height[bestL], height[bestR]) },
              l: bestL,
              r: bestR,
              formula: `Best container [${bestL}, ${bestR}] = ${best}`,
              title: "Container With Most Water",
              metricLabel: "best",
              metricValue: best,
            },
            ans: best,
          },
          explanation: `Maximum water container area is ${best} between indices ${bestL} and ${bestR}.`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
