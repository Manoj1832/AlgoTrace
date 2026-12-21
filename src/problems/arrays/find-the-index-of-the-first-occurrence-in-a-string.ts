import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

export const strStrProblem: ProblemDefinition = {
  id: 28,
  slug: "find-the-index-of-the-first-occurrence-in-a-string",
  title: "Find the Index of the First Occurrence in a String",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Substring Window Match",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0028.Find%20the%20Index%20of%20the%20First%20Occurrence%20in%20a%20String" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/28/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-the-index-of-the-first-occurrence-in-a-string" },
  ],
  explanation: {
    problem: "Return the index of the first occurrence of needle in haystack, or -1 if needle is not part of haystack.",
    intuition: ["Slide a window of length len(needle) across haystack.", "Compare characters inside the window until mismatch or full match.", "Return the first matching start index."],
    whyItWorks: "Checking every offset 0..n-m guarantees finding the leftmost match.",
    commonMistake: ["Looping to i < n instead of i <= n - m reads past the end of haystack."],
    edgeCases: ["needle missing → -1", "needle at index 0"],
    followUps: [{ question: "Guaranteed O(n + m)?", answer: "Use KMP (Knuth-Morris-Pratt) prefix LPS table." }],
    hints: ["Try every starting index i from 0 to n - m."],
  },
  inputFields: [
    { key: "haystack", label: "haystack", type: "string", placeholder: "sadbutsad" },
    { key: "needle", label: "needle", type: "string", placeholder: "sad" },
  ],
  validateInput: (input) => validateStrings(28, input),
  examples: [
    { name: "Found at 0", inputLabel: '"sadbutsad", "sad"', input: { haystack: "sadbutsad", needle: "sad" }, expectedOutput: 0 },
    { name: "Missing", inputLabel: '"leetcode", "leeto"', input: { haystack: "leetcode", needle: "leeto" }, expectedOutput: -1 },
  ],
  approaches: [
    stringApproach(28, {
      id: "window-match",
      name: "Sliding Match",
      isOptimal: false,
      timeComplexity: "O(n · m)",
      spaceComplexity: "O(1)",
      intuition: ["Align needle at each offset i in haystack."],
      steps: ["For i = 0..n-m, match needle char-by-char.", "Return i when j == m.", "Return -1 if none matched."],
    }),
  ],
};
