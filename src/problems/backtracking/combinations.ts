import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { combinations } from "@/engine/lessons/search";

export const combinationsProblem: ProblemDefinition = {
  id: 77,
  slug: "combinations",
  title: "Combinations",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Pruning Combination Tree",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/combinations/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/combinations/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0077.Combinations" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/77/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/combinations" },
  ],
  explanation: {
    problem: "Return all possible combinations of k numbers chosen from the range [1, n].",
    intuition: ["Pick numbers in strictly increasing order (start → n) to avoid duplicates.", "Prune the loop upper bound to n - (k - path.size()) + 1 when too few numbers remain.", "Backtrack by popping the last added number after returning."],
    whyItWorks: "Enforcing strictly increasing choices produces each subset exactly once.",
    commonMistake: ["Appending path directly instead of copying new ArrayList<>(path) mutates saved answers."],
    edgeCases: ["k == n → [[1..n]]", "k == 1 → [[1],[2],...,[n]]"],
    followUps: [{ question: "Number of combinations?", answer: "C(n, k) = n! / (k! (n-k)!)." }],
    hints: ["Loop from start up to n - (k - len(path)) + 1."],
  },
  inputFields: [
    { key: "n", label: "n", type: "number", placeholder: "4" },
    { key: "k", label: "k", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => validateLesson(77, input),
  examples: [
    { name: "C(4,2)", inputLabel: "n=4, k=2", input: { n: 4, k: 2 }, expectedOutput: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
    { name: "C(1,1)", inputLabel: "n=1, k=1", input: { n: 1, k: 1 }, expectedOutput: [[1]] },
  ],
  approaches: [
    lessonApproach(77, combinations, {
      id: "backtracking",
      name: "Pruned Backtracking",
      isOptimal: true,
      timeComplexity: "O(k · C(n, k))",
      spaceComplexity: "O(k)",
      intuition: ["Pick increasing numbers, prune branches with too few remaining."],
      steps: ["Stop when path.size() == k.", "Try i from start to pruned upper bound.", "Choose i, recurse with i+1, undo i."],
    }),
  ],
};
