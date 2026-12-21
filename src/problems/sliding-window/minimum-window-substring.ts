import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

export const minWindowSubstringProblem: ProblemDefinition = {
  id: 76,
  slug: "minimum-window-substring",
  title: "Minimum Window Substring",
  difficulty: "Hard",
  category: "sliding-window",
  pattern: "Expand / Shrink Frequency Window",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/minimum-window-substring/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-window-substring/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0076.Minimum%20Window%20Substring" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/76/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-window-with-characters" },
  ],
  explanation: {
    problem: "Return the shortest substring of s that contains every character of t (including duplicates), or empty string if none exists.",
    intuition: [
      "Build a need frequency map for t and track the number of missing copies.",
      "Expand r until missing reaches zero.",
      "Shrink l as far as possible while staying valid, recording the shortest window.",
    ],
    whyItWorks: "Each pointer moves at most n times, achieving O(|s| + |t|) while checking every minimal valid window.",
    commonMistake: ["Using == instead of .equals() for boxed Integer values in Java breaks for counts >= 128."],
    edgeCases: ["t longer than s → ''", "Duplicate chars in t require matching counts"],
    followUps: [{ question: "Can we speed up when s has many irrelevant chars?", answer: "Filter s down to only indices whose char appears in need." }],
    hints: ["Track how many character copies are still missing."],
  },
  inputFields: [
    { key: "s", label: "s (source)", type: "string", placeholder: "ADOBECODEBANC" },
    { key: "t", label: "t (target)", type: "string", placeholder: "ABC" },
  ],
  validateInput: (input) => validateStrings(76, input),
  examples: [
    { name: "Standard", inputLabel: 's="ADOBECODEBANC", t="ABC"', input: { s: "ADOBECODEBANC", t: "ABC" }, expectedOutput: "BANC" },
    { name: "Exact", inputLabel: 's="a", t="a"', input: { s: "a", t: "a" }, expectedOutput: "a" },
    { name: "Impossible", inputLabel: 's="a", t="aa"', input: { s: "a", t: "aa" }, expectedOutput: "" },
  ],
  approaches: [
    stringApproach(76, {
      id: "sliding-window",
      name: "Frequency Sliding Window",
      isOptimal: true,
      timeComplexity: "O(|s| + |t|)",
      spaceComplexity: "O(|s| + |t|)",
      intuition: ["A window is valid when every required copy is present."],
      steps: ["Count all copies in t.", "Expand r and update missing.", "While missing is zero, save improvements and shrink from l."],
    }),
  ],
};
