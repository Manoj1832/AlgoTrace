import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

export const validPalindromeProblem: ProblemDefinition = {
  id: 125,
  slug: "valid-palindrome",
  title: "Valid Palindrome",
  difficulty: "Easy",
  category: "two-pointers",
  pattern: "Two Pointers + Normalize",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/valid-palindrome/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/valid-palindrome/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0125.Valid%20Palindrome" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/125/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/is-palindrome" },
  ],
  explanation: {
    problem: "Return true if a string reads the same forward and backward after converting uppercase to lowercase and removing non-alphanumeric characters.",
    intuition: [
      "Place l at the start and r at the end of the original string.",
      "Skip non-alphanumeric characters on either side.",
      "Compare lowercased s[l] and s[r]; mismatch immediately returns false.",
    ],
    whyItWorks: "Checking mirrored alphanumeric characters from outside in verifies palindrome symmetry in O(1) extra space.",
    commonMistake: ["Forgetting to guard inner skip loops with l < r causes out-of-bounds errors on punctuation-only strings."],
    edgeCases: ["Empty or punctuation-only string → true", "Digits count as alphanumeric ('0P' → false)"],
    followUps: [{ question: "What if at most one deletion is allowed?", answer: "On the first mismatch, check either s[l+1..r] or s[l..r-1] (LeetCode 680)." }],
    hints: ["Ignore spaces and punctuation in place using two pointers."],
  },
  inputFields: [{ key: "s", label: "s (string)", type: "string", placeholder: "A man, a plan, a canal: Panama" }],
  validateInput: (input) => validateStrings(125, input),
  examples: [
    { name: "Valid", inputLabel: '"race a car"', input: { s: "race a car" }, expectedOutput: false },
    { name: "Palindrome", inputLabel: '"A man, a plan, a canal: Panama"', input: { s: "A man, a plan, a canal: Panama" }, expectedOutput: true },
    { name: "Punctuation", inputLabel: '" , "', input: { s: " , " }, expectedOutput: true },
  ],
  approaches: [
    stringApproach(125, {
      id: "two-pointers",
      name: "In-Place Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Skip non-alphanumeric characters and compare lowercased ends."],
      steps: ["Initialize l = 0, r = n - 1.", "Skip non-alnum chars.", "Compare lowercase pair; return false on mismatch.", "Advance l++, r--."],
    }),
  ],
};
