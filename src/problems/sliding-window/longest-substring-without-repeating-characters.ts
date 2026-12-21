import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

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
      "On a repeat, jump left to max(l, last[c] + 1) — never move l backward.",
      "Update best = max(best, r - l + 1) at every step.",
    ],
    whyItWorks: "The window [l..r] always contains unique characters, and jumping l directly past the prior duplicate skips impossible windows.",
    commonMistake: ["Writing l = last[c] + 1 without Math.max lets l jump backward on stale duplicates (e.g. 'abba')."],
    edgeCases: ["'abba' tests the stale duplicate guard", "Empty string → 0"],
    followUps: [{ question: "How to optimize for ASCII?", answer: "Replace HashMap with int[128] initialized to -1." }],
    hints: ["Store the last index of each character seen so far."],
  },
  inputFields: [{ key: "s", label: "s (string)", type: "string", placeholder: "abba" }],
  validateInput: (input) => validateStrings(3, input),
  examples: [
    { name: "Classic", inputLabel: '"abcabcbb"', input: { s: "abcabcbb" }, expectedOutput: 3 },
    { name: "Stale Dup", inputLabel: '"abba"', input: { s: "abba" }, expectedOutput: 2 },
    { name: "All Same", inputLabel: '"bbbb"', input: { s: "bbbb" }, expectedOutput: 1 },
  ],
  approaches: [
    stringApproach(3, {
      id: "sliding-window-map",
      name: "Window + Last Index Map",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(min(n, charset))",
      intuition: ["Jump l forward using max(l, last[c] + 1)."],
      steps: ["Init last map, l = 0, best = 0.", "Expand r across s.", "If c was seen, update l = max(l, last[c] + 1).", "Update last[c] = r and best."],
    }),
  ],
};
