import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[76];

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
      "Build a need frequency map for t and track formed = distinct chars satisfied.",
      "Expand r until formed == required (valid window).",
      "Shrink l as far as possible while staying valid, recording each shorter window.",
    ],
    whyItWorks: "Each pointer moves at most n times, achieving O(|s| + |t|) while checking every minimal valid window.",
    commonMistake: ["Using == instead of .equals() for boxed Integer values in Java breaks for counts >= 128."],
    edgeCases: ["'AAABBC' / 'AABC' requires both A's", "t longer than s → ''"],
    followUps: [{ question: "Can we speed up when s has many irrelevant chars?", answer: "Filter s down to only indices whose char appears in need." }],
    hints: ["Track how many unique characters in t currently meet their required count."],
  },
  inputFields: [
    { key: "s", label: "s (source)", type: "string", placeholder: "AAABBC" },
    { key: "t", label: "t (target)", type: "string", placeholder: "AABC" },
  ],
  validateInput: (input) => validateStringInput(76, input),
  examples: [
    { name: "Repeated Char", inputLabel: 's="AAABBC", t="AABC"', input: { s: "AAABBC", t: "AABC" }, expectedOutput: "AABBC" },
    { name: "Standard", inputLabel: 's="ADOBECODEBANC", t="ABC"', input: { s: "ADOBECODEBANC", t: "ABC" }, expectedOutput: "BANC" },
    { name: "Impossible", inputLabel: 's="a", t="aa"', input: { s: "a", t: "aa" }, expectedOutput: "" },
  ],
  approaches: [
    {
      id: "sliding-window",
      name: "Frequency Sliding Window",
      isOptimal: true,
      timeComplexity: "O(|s| + |t|)",
      spaceComplexity: "O(|s| + |t|)",
      intuition: ["Expand r to cover t, shrink l to minimize."],
      steps: ["Count characters of t in need.", "Expand r and increment formed when a count matches.", "While formed == required, update best and shrink l."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["l", "r", "formed", "best"],
      simulate: (input) =>
        generateStringTrace(76, {
          s: typeof input.s === "string" ? input.s : "AAABBC",
          t: typeof input.t === "string" ? input.t : "AABC",
        }),
    },
  ],
};
