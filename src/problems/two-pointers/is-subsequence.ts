import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

export const isSubsequenceProblem: ProblemDefinition = {
  id: 392,
  slug: "is-subsequence",
  title: "Is Subsequence",
  difficulty: "Easy",
  category: "two-pointers",
  pattern: "Same-Direction Two Pointers",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/is-subsequence/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/is-subsequence/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0392.Is%20Subsequence" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/392/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/is-subsequence" },
  ],
  explanation: {
    problem: "Return true if string s is a subsequence of string t (characters appear in order, not necessarily contiguously).",
    intuition: [
      "Walk pointer i through s and pointer j through t.",
      "Whenever s[i] == t[j], match it and advance i.",
      "Always advance j. At the end, check whether i reached len(s).",
    ],
    whyItWorks: "Greedily matching each character of s at its earliest possible position in t leaves the largest remaining suffix for the rest of s.",
    commonMistake: ["Forgetting that empty s is always a subsequence of any t."],
    edgeCases: ["s = '' → true", "len(s) > len(t) → false"],
    followUps: [{ question: "What if billions of queries s arrive for one fixed t?", answer: "Preprocess index lists per character in t and binary-search the next index." }],
    hints: ["Greedily match the first occurrence of each needed character."],
  },
  inputFields: [
    { key: "s", label: "s (subsequence)", type: "string", placeholder: "abc" },
    { key: "t", label: "t (target string)", type: "string", placeholder: "ahbgdc" },
  ],
  validateInput: (input) => validateStrings(392, input),
  examples: [
    { name: "Match", inputLabel: 's="abc", t="ahbgdc"', input: { s: "abc", t: "ahbgdc" }, expectedOutput: true },
    { name: "No Match", inputLabel: 's="axc", t="ahbgdc"', input: { s: "axc", t: "ahbgdc" }, expectedOutput: false },
    { name: "Empty s", inputLabel: 's="", t="abc"', input: { s: "", t: "abc" }, expectedOutput: true },
  ],
  approaches: [
    stringApproach(392, {
      id: "two-pointers",
      name: "Two Pointers",
      isOptimal: true,
      timeComplexity: "O(|s| + |t|)",
      spaceComplexity: "O(1)",
      intuition: ["Match s[i] greedily against t[j]."],
      steps: ["Initialize i = 0, j = 0.", "Loop while both are in bounds.", "Advance i on match; always advance j.", "Return i == len(s)."],
    }),
  ],
};
