import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { permutations } from "@/engine/lessons/search";

export const permutationsProblem: ProblemDefinition = {
  id: 46,
  slug: "permutations",
  title: "Permutations",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Used-Flag Decision Tree",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/permutations/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/permutations/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0046.Permutations" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/46/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/permutations" },
  ],
  explanation: {
    problem: "Given distinct integers nums, return all possible permutations in any order.",
    intuition: ["At each level, pick any unused element and mark used[i] = true.", "Recurse until path.size() == nums.length.", "Undo by popping path and setting used[i] = false."],
    whyItWorks: "Tracking used[] guarantees every index appears exactly once per root-to-leaf permutation.",
    commonMistake: ["Forgetting to copy path when saving to res leaves all entries empty after backtracking."],
    edgeCases: ["Single element [1] → [[1]]"],
    followUps: [{ question: "With duplicate elements?", answer: "Sort nums and skip duplicates with if (i > 0 && nums[i] == nums[i-1] && !used[i-1]) continue (LeetCode 47)." }],
    hints: ["Try every unused index, recurse, then unmark and pop."],
  },
  inputFields: [{ key: "nums", label: "nums (max 3-4)", type: "number-array", placeholder: "1, 2, 3" }],
  validateInput: (input) => validateLesson(46, input),
  examples: [
    { name: "[1,2,3]", inputLabel: "[1,2,3]", input: { nums: [1, 2, 3] }, expectedOutput: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
    { name: "[1]", inputLabel: "[1]", input: { nums: [1] }, expectedOutput: [[1]] },
  ],
  approaches: [
    lessonApproach(46, permutations, {
      id: "used-flag-dfs",
      name: "Used-Flag Backtracking",
      isOptimal: true,
      timeComplexity: "O(n · n!)",
      spaceComplexity: "O(n)",
      intuition: ["Branch on all unused indices, restore on backtrack."],
      steps: ["Save copy of path when full.", "For each unused i, mark used, push, recurse, pop, unmark."],
    }),
  ],
};
