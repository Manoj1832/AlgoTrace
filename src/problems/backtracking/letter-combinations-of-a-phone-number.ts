import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { phone } from "@/engine/lessons/search";

export const letterCombinationsProblem: ProblemDefinition = {
  id: 17,
  slug: "letter-combinations-of-a-phone-number",
  title: "Letter Combinations of a Phone Number",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Phone Keypad Backtracking",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0017.Letter%20Combinations%20of%20a%20Phone%20Number" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/17/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/combinations-of-a-phone-number" },
  ],
  explanation: {
    problem: "Given digits 2–9, return all possible letter combinations they can represent on a phone keypad.",
    intuition: ["Each digit maps to 3–4 letters, forming one level of the recursion tree.", "Choose a letter, recurse to i + 1, then undo (pop) to try the next letter.", "Record the path when i == digits.length()."],
    whyItWorks: "DFS explores every root-to-leaf path in the Cartesian product of digit letter sets.",
    commonMistake: ["Forgetting to handle empty input '' → [] (not [''])."],
    edgeCases: ["Empty string '' → []"],
    followUps: [{ question: "Time complexity?", answer: "O(n · 4ⁿ)." }],
    hints: ["Branch one recursion level per digit."],
  },
  inputFields: [{ key: "digits", label: "digits (2-9)", type: "string", placeholder: "23" }],
  validateInput: (input) => validateLesson(17, input),
  examples: [
    { name: "23", inputLabel: '"23"', input: { digits: "23" }, expectedOutput: ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"] },
    { name: "Empty", inputLabel: '""', input: { digits: "" }, expectedOutput: [] },
  ],
  approaches: [
    lessonApproach(17, phone, {
      id: "backtracking",
      name: "DFS Backtracking",
      isOptimal: true,
      timeComplexity: "O(n · 4ⁿ)",
      spaceComplexity: "O(n)",
      intuition: ["Choose a letter per digit, recurse, undo on return."],
      steps: ["Handle empty digits.", "Recurse across mapped letters at index i.", "Emit path at depth len(digits)."],
    }),
  ],
};
