import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { parentheses } from "@/engine/lessons/search";

export const generateParenthesesProblem: ProblemDefinition = {
  id: 22,
  slug: "generate-parentheses",
  title: "Generate Parentheses",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Open/Close Pruning Backtracking",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/generate-parentheses/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/generate-parentheses/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0022.Generate%20Parentheses" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/22/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/generate-parentheses" },
  ],
  explanation: {
    problem:
      "Given n pairs of parentheses, generate all combinations of well-formed (valid) parentheses.",
    intuition: [
      "Build the string one character at a time while tracking open and close counts.",
      "You can add '(' whenever open < n.",
      "You can add ')' only when close < open so the prefix never becomes invalid.",
    ],
    whyItWorks:
      "Pruning branches where close >= open ensures every reached leaf of length 2n is guaranteed to be balanced — no wasted validation needed.",
    commonMistake: [
      "Allowing close < n instead of close < open, which produces invalid strings like ')('.",
      "Forgetting to undo (pop) the last character when using a mutable StringBuilder.",
    ],
    edgeCases: [
      "n = 1 → ['()']",
      "n = 2 → ['(())', '()()']",
      "n = 3 → 5 valid combinations (Catalan number C_3 = 5)",
    ],
    followUps: [
      {
        question: "How many valid combinations exist for a given n?",
        answer: "The nth Catalan number: (1 / (n + 1)) * C(2n, n).",
      },
      {
        question: "Why is backtracking better than generating all 2^(2n) strings?",
        answer: "Invalid prefixes are pruned immediately, saving exponential work.",
      },
    ],
    hints: [
      "Track open and close counts in your recursive parameters.",
      "When are you allowed to append ')'?",
    ],
  },
  inputFields: [
    { key: "n", label: "n (number of pairs, 1–6)", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => validateLesson(22, input),
  examples: [
    { name: "n = 2", inputLabel: "n = 2", input: { n: 2 }, expectedOutput: ["(())", "()()"] },
    { name: "n = 1", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: ["()"] },
    { name: "n = 3", inputLabel: "n = 3", input: { n: 3 }, expectedOutput: ["((()))", "(()())", "(())()", "()(())", "()()()"] },
  ],
  approaches: [
    lessonApproach(22, parentheses, {
      id: "backtracking",
      name: "Backtracking",
      isOptimal: true,
      timeComplexity: "O(4ⁿ / √n)",
      spaceComplexity: "O(n)",
      intuition: [
        "Choose '(' if open < n.",
        "Choose ')' if close < open.",
        "Record the string when length reaches 2n and backtrack.",
      ],
      steps: [
        "Start backtrack('', open=0, close=0).",
        "If len == 2n, add current string to results and return.",
        "If open < n, append '(', recurse with open+1, then undo.",
        "If close < open, append ')', recurse with close+1, then undo.",
      ],
    }),
  ],
};
