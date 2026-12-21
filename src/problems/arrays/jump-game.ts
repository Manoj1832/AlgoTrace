import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean canJump(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) {
                return false;
            }
            farthest = Math.max(farthest, i + nums[i]);
        }
        return true;
    }
}`;

const PYTHON = `class Solution:
    def canJump(self, nums: list[int]) -> bool:
        farthest = 0
        for i, jump in enumerate(nums):
            if i > farthest:
                return False
            farthest = max(farthest, i + jump)
        return True`;

export const jumpGameProblem: ProblemDefinition = {
  id: 55,
  slug: "jump-game",
  title: "Jump Game",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Greedy Max Reach",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/jump-game/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/jump-game/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0055.Jump%20Game" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/55/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/jump-game" },
  ],
  explanation: {
    problem:
      "Each element nums[i] represents your maximum jump length from index i. Starting at index 0, return true if you can reach the last index.",
    intuition: [
      "Maintain farthest — the furthest index reachable so far.",
      "If the current index i ever exceeds farthest, you are stranded and must return false.",
      "Otherwise update farthest = max(farthest, i + nums[i]).",
    ],
    whyItWorks:
      "Reachability is contiguous: if you can reach index k, you can also reach every index in [0, k].",
    commonMistake: [
      "Stopping early at a zero even when an earlier index could jump right over it.",
    ],
    edgeCases: [
      "Single element [0] → return true",
      "Leading zero [0, 1] → return false",
      "Zero at the last index [2, 0, 0] → return true",
    ],
    followUps: [
      {
        question: "How do you find the minimum number of jumps to reach the end?",
        answer: "Use greedy BFS windows tracking currentEnd and farthest (LeetCode 45).",
      },
      {
        question: "Can we exit early once farthest >= n - 1?",
        answer: "Yes, that immediately returns true without scanning the remaining elements.",
      },
    ],
    hints: [
      "Track a single integer: the farthest index reachable from indices 0..i.",
      "When is index i completely unreachable?",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums (non-negative jumps)", type: "number-array", placeholder: "[2, 3, 1, 1, 4]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 element.";
    if (nums.some((n) => n < 0)) return "All jump lengths must be >= 0.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Reachable", inputLabel: "[2,3,1,1,4]", input: { nums: [2, 3, 1, 1, 4] }, expectedOutput: true },
    { name: "Blocked by 0", inputLabel: "[3,2,1,0,4]", input: { nums: [3, 2, 1, 0, 4] }, expectedOutput: false },
    { name: "Single Element", inputLabel: "[0]", input: { nums: [0] }, expectedOutput: true },
  ],
  approaches: [
    {
      id: "greedy-reach",
      name: "Greedy Max Reach",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Track farthest reachable index.",
        "If i > farthest, return false.",
        "Update farthest = max(farthest, i + nums[i]).",
      ],
      steps: [
        "Set farthest = 0.",
        "Loop i from 0 to n - 1.",
        "If i > farthest, return false.",
        "Update farthest = max(farthest, i + nums[i]).",
        "Return true.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "nums[i]", "i+nums[i]", "farthest"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const sb = new StepBuilder();
        let farthest = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { farthest },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: "Start at index 0 with farthest reachable index = 0.",
          dryRun: { i: "-", "nums[i]": "-", "i+nums[i]": "-", farthest: 0 },
        });

        for (let i = 0; i < nums.length; i++) {
          if (i > farthest) {
            sb.add({
              operation: "Unreachable Index!",
              javaLines: [5, 6],
              pythonLines: [5, 6],
              variables: { i, farthest, result: false },
              pointers: { i },
              dataStructures: { array: nums, arrayLabel: "nums" },
              highlights: [{ target: "array", key: i, color: "red", label: "stuck" }],
              condition: `${i} > ${farthest}`,
              conditionResult: true,
              explanation: `Cannot reach index ${i} (farthest is ${farthest}). Return false.`,
              output: false,
              isIterationBoundary: true,
              isOutputStep: true,
              dryRun: { i, "nums[i]": nums[i], "i+nums[i]": "-", farthest },
            });
            return sb.build();
          }

          const reach = i + nums[i];
          const improved = reach > farthest;
          if (improved) farthest = reach;

          sb.add({
            operation: improved ? "Extend Reach" : "Keep Reach",
            javaLines: [8],
            pythonLines: [7],
            variables: { i, "nums[i]": nums[i], reach, farthest },
            pointers: { i },
            dataStructures: {
              array: nums,
              windowRange: [0, Math.min(farthest, nums.length - 1)],
              arrayLabel: "nums",
            },
            highlights: [
              { target: "array", key: i, color: improved ? "orange" : "blue", label: `→${reach}` },
            ],
            condition: `${i} > ${farthest}`,
            conditionResult: false,
            explanation: improved
              ? `From index ${i} jump ${nums[i]} extends farthest to ${farthest}.`
              : `From index ${i} reach is ${reach} (farthest remains ${farthest}).`,
            isIterationBoundary: true,
            dryRun: { i, "nums[i]": nums[i], "i+nums[i]": reach, farthest },
          });
        }

        sb.add({
          operation: "End Reachable!",
          javaLines: [10],
          pythonLines: [8],
          variables: { farthest, result: true },
          dataStructures: { array: nums, arrayLabel: "nums" },
          highlights: [{ target: "array", key: nums.length - 1, color: "green", label: "done" }],
          explanation: `All indices reached. Return true.`,
          output: true,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
