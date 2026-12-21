import { lessonApproach } from "@/engine/lessons/core";
import { interval } from "@/engine/lessons/prefixes";
import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[5];

export const longestPalindromicSubstringProblem: ProblemDefinition = {
  id: 5,
  slug: "longest-palindromic-substring",
  title: "Longest Palindromic Substring",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "Expand Around Center",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/longest-palindromic-substring/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-palindromic-substring/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0005.Longest%20Palindromic%20Substring" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/5/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-palindromic-substring" },
  ],
  explanation: {
    problem: "Return the longest palindromic substring inside string s.",
    intuition: ["Every palindrome expands symmetrically around its center.", "Check both odd center (i, i) and even center (i, i + 1) at each index.", "Keep track of the longest half-open span [bestL, bestL + bestLen)."],
    whyItWorks: "Checking all 2n - 1 centers finds the global longest palindrome in O(n²) time and O(1) space.",
    commonMistake: ["Only checking odd centers misses even-length palindromes like 'bb' in 'cbbd'."],
    edgeCases: ["Single character returns itself", "Even palindrome 'cbbd' → 'bb'"],
    followUps: [{ question: "Linear-time algorithm?", answer: "Manacher's algorithm runs in O(n)." }],
    hints: ["Expand outward from (i, i) and (i, i + 1) at every index."],
  },
  inputFields: [{ key: "s", label: "s", type: "string", placeholder: "cbbd" }],
  validateInput: (input) => validateStringInput(5, input),
  examples: [
    { name: "cbbd", inputLabel: '"cbbd"', input: { s: "cbbd" }, expectedOutput: "bb" },
    { name: "babad", inputLabel: '"babad"', input: { s: "babad" }, expectedOutput: "bab" },
  ],
  approaches: [
    {
      id: "expand-center",
      name: "Expand Around Center",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      intuition: ["Expand odd and even centers at every index."],
      steps: ["For each i, call expand(i, i) and expand(i, i+1).", "Save best span whenever length improves.", "Return s[bestL..bestL+bestLen)."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["center", "kind", "span", "best"],
      simulate: (input) => generateStringTrace(5, { s: typeof input.s === "string" ? input.s : "cbbd" }),
    },
    lessonApproach(5, interval, {
      id: "interval-dp",
      name: "Interval DP",
      isOptimal: false,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n²)",
      intuition: ["Equal endpoints form a palindrome if the shorter interior is a palindrome."],
      steps: ["Visit lengths from 1 to n.", "Check both ends before reading the interior.", "Keep the first longest match."],
    }),
  ],
};
