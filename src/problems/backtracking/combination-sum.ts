import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { combinationSum } from "@/engine/lessons/search";

export const combinationSumProblem: ProblemDefinition = {
  id: 39,
  slug: "combination-sum",
  title: "Combination Sum",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Include / Skip Backtracking",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/combination-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/combination-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0039.Combination%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/39/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/combination-target-sum" },
  ],
  explanation: {
    problem: "Return all unique combinations of candidates that sum to target. Each number may be reused unlimited times.",
    intuition: ["At index idx, either TAKE candidates[idx] (staying at idx for reuse) or SKIP it (advancing to idx + 1).", "Accept path when rem == 0.", "Prune when rem < 0 or idx == len."],
    whyItWorks: "Fixing index order prevents duplicate permutations like [2, 3] and [3, 2].",
    commonMistake: ["Advancing idx + 1 on the take branch disallows reusing the same candidate."],
    edgeCases: ["No combination sums to target → []"],
    followUps: [{ question: "Each number used at most once?", answer: "Sort candidates, skip duplicates, and pass idx + 1 on take (LeetCode 40)." }],
    hints: ["Take (stay at idx, rem - c[idx]) or skip (move to idx + 1, rem)."],
  },
  inputFields: [
    { key: "candidates", label: "candidates", type: "number-array", placeholder: "2, 3, 6, 7" },
    { key: "target", label: "target", type: "number", placeholder: "7" },
  ],
  validateInput: (input) => validateLesson(39, input),
  examples: [
    { name: "Target 7", inputLabel: "[2,3,6,7], target=7", input: { candidates: [2, 3, 6, 7], target: 7 }, expectedOutput: [[2, 2, 3], [7]] },
    { name: "No Match", inputLabel: "[2], target=1", input: { candidates: [2], target: 1 }, expectedOutput: [] },
  ],
  approaches: [
    lessonApproach(39, combinationSum, {
      id: "include-skip",
      name: "Include / Skip Tree",
      isOptimal: true,
      timeComplexity: "O(2^(n+t/m))",
      spaceComplexity: "O(n+t/m)",
      intuition: ["Take current candidate (reusable) or skip to next."],
      steps: ["Accept when rem == 0.", "Prune when rem < 0 or idx == n.", "Branch take (idx) and skip (idx+1)."],
    }),
  ],
};
