import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[28];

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
    intuition: ["Slide starting offset i across haystack.", "Compare characters one by one with j until mismatch or full match.", "On mismatch, break and resume comparison at offset i + 1."],
    whyItWorks: "Checking every offset 0..n-m guarantees finding the leftmost match.",
    commonMistake: ["Looping to i < n instead of i <= n - m reads past the end of haystack."],
    edgeCases: ["'aaab' & 'aab' mismatches at index 2 and resumes at 1", "Empty needle → 0"],
    followUps: [{ question: "Guaranteed O(n + m)?", answer: "Use KMP (Knuth-Morris-Pratt) prefix LPS table." }],
    hints: ["Try every starting index i from 0 to n - m."],
  },
  inputFields: [
    { key: "haystack", label: "haystack", type: "string", placeholder: "aaab" },
    { key: "needle", label: "needle", type: "string", placeholder: "aab" },
  ],
  validateInput: (input) => validateStringInput(28, input),
  examples: [
    { name: "Resume At 1", inputLabel: '"aaab", "aab"', input: { haystack: "aaab", needle: "aab" }, expectedOutput: 1 },
    { name: "Found at 0", inputLabel: '"sadbutsad", "sad"', input: { haystack: "sadbutsad", needle: "sad" }, expectedOutput: 0 },
    { name: "Missing", inputLabel: '"leetcode", "leeto"', input: { haystack: "leetcode", needle: "leeto" }, expectedOutput: -1 },
  ],
  approaches: [
    {
      id: "window-match",
      name: "Sliding Match",
      isOptimal: true,
      timeComplexity: "O(n · m)",
      spaceComplexity: "O(1)",
      intuition: ["Align needle at each offset i in haystack."],
      steps: ["For i = 0..n-m, match needle char-by-char.", "Break on mismatch and advance i.", "Return i when j == m, else -1."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["i", "j", "hChar", "nChar", "state"],
      simulate: (input) =>
        generateStringTrace(28, {
          haystack: typeof input.haystack === "string" ? input.haystack : "aaab",
          needle: typeof input.needle === "string" ? input.needle : "aab",
        }),
    },
  ],
};
