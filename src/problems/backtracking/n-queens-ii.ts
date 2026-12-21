import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { queens } from "@/engine/lessons/search";

export const nQueensIIProblem: ProblemDefinition = {
  id: 52,
  slug: "n-queens-ii",
  title: "N-Queens II",
  difficulty: "Hard",
  category: "backtracking",
  pattern: "Row-by-Row Board Backtracking",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/n-queens-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/n-queens-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0052.N-Queens%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/52/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/n-queens-ii" },
  ],
  explanation: {
    problem: "Return the number of distinct ways to place n queens on an n × n chessboard so no two attack each other.",
    intuition: ["Place one queen per row r = 0..n-1.", "Track occupied columns c, main diagonals (r - c), and anti-diagonals (r + c) in O(1).", "Increment count when r == n, then backtrack by clearing the flags."],
    whyItWorks: "Checking column and both diagonal sets eliminates all invalid queen placements immediately.",
    commonMistake: ["Forgetting to add +n offset to main diagonal index (r - c) when using arrays in Java."],
    edgeCases: ["n = 1 → 1", "n = 2, 3 → 0", "n = 4 → 2"],
    followUps: [{ question: "Optimize further?", answer: "Replace sets with three integer bitmasks." }],
    hints: ["Diagonals share constant (r - c) and (r + c)."],
  },
  inputFields: [{ key: "n", label: "n (1..6)", type: "number", placeholder: "4" }],
  validateInput: (input) => validateLesson(52, input),
  examples: [
    { name: "n = 4", inputLabel: "n = 4", input: { n: 4 }, expectedOutput: 2 },
    { name: "n = 1", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: 1 },
  ],
  approaches: [
    lessonApproach(52, queens, {
      id: "n-queens-bt",
      name: "Diagonal Sets BT",
      isOptimal: true,
      timeComplexity: "O(n!)",
      spaceComplexity: "O(n)",
      intuition: ["Track cols, r-c, and r+c to prune attacks in O(1)."],
      steps: ["Base case r == n increments count.", "Try each safe column c.", "Place queen, recurse r+1, remove queen."],
    }),
  ],
};
