import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l];
                l++;
            } else {
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r];
                r--;
            }
        }
        return water;
    }
}`;

const PYTHON = `class Solution:
    def trap(self, height: list[int]) -> int:
        l, r = 0, len(height) - 1
        left_max = right_max = water = 0
        while l < r:
            if height[l] < height[r]:
                left_max = max(left_max, height[l])
                water += left_max - height[l]
                l += 1
            else:
                right_max = max(right_max, height[r])
                water += right_max - height[r]
                r -= 1
        return water`;

export const trappingRainWaterProblem: ProblemDefinition = {
  id: 42,
  slug: "trapping-rain-water",
  title: "Trapping Rain Water",
  difficulty: "Hard",
  category: "array-string",
  pattern: "Two Pointers (Left/Right Max)",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/trapping-rain-water/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/trapping-rain-water/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0042.Trapping%20Rain%20Water" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/42/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/trapping-rain-water" },
  ],
  explanation: {
    problem:
      "Given elevation map bar heights, compute how much rainwater can be trapped between the buildings after raining.",
    intuition: [
      "Water above any bar equals min(leftMax, rightMax) - height[i].",
      "Always advance the shorter side pointer (l or r).",
      "Update that side's running max and add trapped water in O(1) space.",
    ],
    whyItWorks:
      "When height[l] < height[r], leftMax is guaranteed to be the limiting wall regardless of taller bars unseen in the middle.",
    commonMistake: [
      "Using O(n) prefix/suffix arrays when two pointers uses O(1) space.",
    ],
    edgeCases: [
      "Monotonic bars trap 0 water",
      "Fewer than 3 bars traps 0 water",
    ],
    followUps: [
      {
        question: "How does this extend to a 2D elevation grid?",
        answer: "Use a min-heap starting from the outer boundary inward (LeetCode 407).",
      },
    ],
    hints: [
      "Track leftMax and rightMax while moving the shorter pointer inward.",
    ],
  },
  inputFields: [
    { key: "height", label: "height", type: "number-array", placeholder: "[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]" },
  ],
  validateInput: (input) => {
    const h = input.height as number[];
    if (!Array.isArray(h) || h.length === 0) return "Enter at least 1 bar height.";
    if (h.some((x) => x < 0)) return "Heights must be >= 0.";
    if (h.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Classic Map", inputLabel: "[0,1,0,2,1,0,1,3,2,1,2,1]", input: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }, expectedOutput: 6 },
    { name: "Deep Valley", inputLabel: "[4,2,0,3,2,5]", input: { height: [4, 2, 0, 3, 2, 5] }, expectedOutput: 9 },
    { name: "Flat Slope", inputLabel: "[1,2,3,4]", input: { height: [1, 2, 3, 4] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "two-pointers",
      name: "Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Move whichever side has the smaller bar.",
        "Add sideMax - height[idx] to total water.",
      ],
      steps: [
        "Set l = 0, r = n - 1, leftMax = 0, rightMax = 0, water = 0.",
        "While l < r, compare height[l] and height[r].",
        "Update leftMax/rightMax and add trapped water.",
        "Advance pointer inward.",
        "Return water.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "leftMax", "rightMax", "add", "water"],
      simulate: (input) => {
        const height = (input.height as number[]) ?? [];
        const sb = new StepBuilder();
        const trapped = Array(height.length).fill(0);
        let l = 0;
        let r = height.length - 1;
        let leftMax = 0;
        let rightMax = 0;
        let water = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { l, r, leftMax, rightMax, water },
          dataStructures: {
            waterBars: {
              heights: height,
              trapped: [...trapped],
              l,
              r,
              formula: "water += sideMax - height[i]",
              title: "Trapping Rain Water",
              metricLabel: "water",
              metricValue: 0,
            },
            ans: 0,
          },
          explanation: "Start pointers at both ends with leftMax = rightMax = water = 0.",
          dryRun: { l, r, leftMax, rightMax, add: 0, water: 0 },
        });

        while (l < r) {
          if (height[l] < height[r]) {
            leftMax = Math.max(leftMax, height[l]);
            const add = leftMax - height[l];
            trapped[l] = add;
            water += add;
            const formula = `leftMax(${leftMax}) - height[${l}](${height[l]}) = +${add}`;
            sb.add({
              operation: add > 0 ? `Trap +${add} at index ${l}` : `Update leftMax = ${leftMax}`,
              javaLines: [6, 7, 8, 9],
              pythonLines: [6, 7, 8, 9],
              variables: { l, r, leftMax, rightMax, add, water },
              dataStructures: {
                waterBars: {
                  heights: height,
                  trapped: [...trapped],
                  l,
                  r,
                  formula,
                  title: "Trapping Rain Water",
                  metricLabel: "water",
                  metricValue: water,
                },
                ans: water,
              },
              condition: `h[${l}] < h[${r}]`,
              conditionResult: true,
              explanation: `${formula}. Total water = ${water}. Move l right.`,
              isIterationBoundary: true,
              dryRun: { l, r, leftMax, rightMax, add: `+${add}`, water },
            });
            l++;
          } else {
            rightMax = Math.max(rightMax, height[r]);
            const add = rightMax - height[r];
            trapped[r] = add;
            water += add;
            const formula = `rightMax(${rightMax}) - height[${r}](${height[r]}) = +${add}`;
            sb.add({
              operation: add > 0 ? `Trap +${add} at index ${r}` : `Update rightMax = ${rightMax}`,
              javaLines: [10, 11, 12, 13],
              pythonLines: [10, 11, 12, 13],
              variables: { l, r, leftMax, rightMax, add, water },
              dataStructures: {
                waterBars: {
                  heights: height,
                  trapped: [...trapped],
                  l,
                  r,
                  formula,
                  title: "Trapping Rain Water",
                  metricLabel: "water",
                  metricValue: water,
                },
                ans: water,
              },
              condition: `h[${l}] >= h[${r}]`,
              conditionResult: false,
              explanation: `${formula}. Total water = ${water}. Move r left.`,
              isIterationBoundary: true,
              dryRun: { l, r, leftMax, rightMax, add: `+${add}`, water },
            });
            r--;
          }
        }

        sb.add({
          operation: "Return Total Water",
          javaLines: [16],
          pythonLines: [14],
          variables: { water },
          dataStructures: {
            waterBars: {
              heights: height,
              trapped: [...trapped],
              l,
              r,
              formula: `Total trapped water = ${water}`,
              title: "Trapping Rain Water",
              metricLabel: "water",
              metricValue: water,
            },
            ans: water,
          },
          explanation: `Total trapped rainwater: ${water} units.`,
          output: water,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
