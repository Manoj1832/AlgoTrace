import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[3];

export const longestSubstringProblem: ProblemDefinition = {
  id: 3,
  slug: "longest-substring-without-repeating-characters",
  title: "Longest Substring Without Repeating Characters",
  difficulty: "Medium",
  category: "sliding-window",
  pattern: "Sliding Window + Last Index Map",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0003.Longest%20Substring%20Without%20Repeating%20Characters" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/3/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-substring-without-duplicates" },
  ],
  explanation: {
    problem: "Find the length of the longest substring without repeating characters.",
    intuition: [
      "Expand window right with r and remember each character's last seen index.",
      "On a repeat inside the window (last[c] + 1 > l), advance l past the prior occurrence.",
      "Update best whenever r - l + 1 exceeds best.",
    ],
    whyItWorks: "The half-open window [l, r + 1) always contains unique characters, and stale duplicates before l never move l backward.",
    commonMistake: ["Writing l = last[c] + 1 without checking last[c] + 1 > l moves l backward on 'abba'."],
    edgeCases: ["'abba' tests stale duplicate guard", "Empty string → 0"],
    followUps: [{ question: "How to optimize for ASCII?", answer: "Replace HashMap with int[128] initialized to -1." }],
    hints: ["Store the last index of each character seen so far."],
  },
  inputFields: [{ key: "s", label: "s (string)", type: "string", placeholder: "abba" }],
  validateInput: (input) => validateStringInput(3, input),
  examples: [
    { name: "Stale Dup", inputLabel: '"abba"', input: { s: "abba" }, expectedOutput: 2 },
    { name: "Classic", inputLabel: '"abcabcbb"', input: { s: "abcabcbb" }, expectedOutput: 3 },
    { name: "All Same", inputLabel: '"bbbb"', input: { s: "bbbb" }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "sliding-window-map",
      name: "Window + Last Index Map",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(min(n, charset))",
      intuition: ["Jump l forward only when last[c] + 1 > l."],
      steps: ["Init last map, l = 0, best = 0.", "Expand r across s.", "If c was seen inside [l, r), advance l.", "Update last[c] = r and best if larger."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["r", "c", "l", "window", "best"],
      simulate: (input) => generateStringTrace(3, { s: typeof input.s === "string" ? input.s : "abba" }),
    },
  ],
};
