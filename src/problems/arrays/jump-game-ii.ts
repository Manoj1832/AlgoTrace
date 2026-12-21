import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int jump(int[] nums) {
        int jumps = 0, currentEnd = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == currentEnd) {
                jumps++;
                currentEnd = farthest;
            }
        }
        return jumps;
    }
}`;

const PYTHON = `class Solution:
    def jump(self, nums: list[int]) -> int:
        jumps = 0
        current_end = 0
        farthest = 0
        for i in range(len(nums) - 1):
            farthest = max(farthest, i + nums[i])
            if i == current_end:
                jumps += 1
                current_end = farthest
        return jumps`;

export const jumpGameIIProblem: ProblemDefinition = {
  id: 45,
  slug: "jump-game-ii",
  title: "Jump Game II",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Greedy BFS Window",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/jump-game-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/jump-game-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0045.Jump%20Game%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/45/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/jump-game-ii" },
  ],
  explanation: {
    problem:
      "Given an array of jump lengths where reaching the last index is guaranteed, return the minimum number of jumps required to reach index n - 1.",
    intuition: [
      "Think of each jump as a BFS level covering a range of indices up to currentEnd.",
      "While scanning the current level, track farthest — the end of the next level.",
      "When i reaches currentEnd, commit a jump and advance currentEnd = farthest.",
    ],
    whyItWorks:
      "Every jump expands the reachable frontier as far as possible, which is provably equivalent to shortest-path BFS in O(1) space.",
    commonMistake: [
      "Looping up to nums.length instead of nums.length - 1, causing an extra jump at the finish line.",
    ],
    edgeCases: [
      "Single element [0] → 0 jumps",
      "Jump straight to end [5, 1, 1] → 1 jump",
    ],
    followUps: [
      {
        question: "What if reaching the end is NOT guaranteed?",
        answer: "Check if farthest <= currentEnd when i == currentEnd, and return -1.",
      },
      {
        question: "How is this related to BFS?",
        answer: "Each window represents one BFS layer of indices reachable in the exact same number of jumps.",
      },
    ],
    hints: [
      "Stop the loop at n - 2 (before the last index).",
      "Commit a jump only when i reaches the boundary of the current level.",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums (guaranteed reachable)", type: "number-array", placeholder: "[2, 3, 1, 1, 4]" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 element.";
    if (nums.some((n) => n < 0)) return "All values must be >= 0.";
    if (nums.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "[2,3,1,1,4]", input: { nums: [2, 3, 1, 1, 4] }, expectedOutput: 2 },
    { name: "One Jump", inputLabel: "[4,1,1,1]", input: { nums: [4, 1, 1, 1] }, expectedOutput: 1 },
    { name: "Single Element", inputLabel: "[0]", input: { nums: [0] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "greedy-bfs",
      name: "Greedy BFS Window",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Treat each jump's reachable range as a BFS level.",
        "Advance farthest across the level, increment jumps at currentEnd.",
      ],
      steps: [
        "Set jumps = 0, currentEnd = 0, farthest = 0.",
        "For i from 0 to n - 2: farthest = max(farthest, i + nums[i]).",
        "If i == currentEnd, increment jumps and set currentEnd = farthest.",
        "Return jumps.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "farthest", "currentEnd", "jumps"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const sb = new StepBuilder();
        let jumps = 0;
        let currentEnd = 0;
        let farthest = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3, 4, 5],
          variables: { jumps, currentEnd, farthest },
          dataStructures: { array: nums, arrayLabel: "nums" },
          explanation: "Start at index 0 with 0 jumps.",
          dryRun: { i: "-", farthest: 0, currentEnd: 0, jumps: 0 },
        });

        for (let i = 0; i < nums.length - 1; i++) {
          farthest = Math.max(farthest, i + nums[i]);
          const commit = i === currentEnd;
          if (commit) {
            jumps++;
            currentEnd = farthest;
          }
          sb.add({
            operation: commit ? `Jump #${jumps}!` : "Scan Level",
            javaLines: commit ? [5, 6, 7, 8] : [5, 6],
            pythonLines: commit ? [7, 8, 9, 10] : [7, 8],
            variables: { i, "nums[i]": nums[i], farthest, currentEnd, jumps },
            pointers: { i, end: Math.min(currentEnd, nums.length - 1) },
            dataStructures: {
              array: nums,
              windowRange: [i, Math.min(currentEnd, nums.length - 1)],
              arrayLabel: "nums",
            },
            highlights: [
              {
                target: "array",
                key: i,
                color: commit ? "green" : "blue",
                label: commit ? `j=${jumps}` : "scan",
              },
            ],
            condition: "i == currentEnd",
            conditionResult: commit,
            explanation: commit
              ? `Reached level end! Commit jump #${jumps}, new currentEnd = ${currentEnd}.`
              : `Update farthest = ${farthest}. Continue scanning level.`,
            isIterationBoundary: true,
            dryRun: { i, farthest, currentEnd, jumps },
          });
        }

        sb.add({
          operation: "Return Min Jumps",
          javaLines: [11],
          pythonLines: [11],
          variables: { jumps },
          dataStructures: { array: nums, arrayLabel: "nums" },
          highlights: [{ target: "array", key: nums.length - 1, color: "green", label: "goal" }],
          explanation: `Minimum jumps to reach end: ${jumps}.`,
          output: jumps,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
