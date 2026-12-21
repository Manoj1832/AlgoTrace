import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                return false;
            }
            l++;
            r--;
        }
        return true;
    }
}`;

const PYTHON = `class Solution:
    def isPalindrome(self, s: str) -> bool:
        l, r = 0, len(s) - 1
        while l < r:
            while l < r and not s[l].isalnum():
                l += 1
            while l < r and not s[r].isalnum():
                r -= 1
            if s[l].lower() != s[r].lower():
                return False
            l += 1
            r -= 1
        return True`;

const isAlnum = (ch: string) => /^[a-z0-9]$/i.test(ch);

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
  validateInput: (input) => (typeof input.s === "string" ? null : "Enter a valid string."),
  examples: [
    { name: "Valid", inputLabel: '"race a car"', input: { s: "race a car" }, expectedOutput: false },
    { name: "Palindrome", inputLabel: '"A man, a plan, a canal: Panama"', input: { s: "A man, a plan, a canal: Panama" }, expectedOutput: true },
    { name: "Punctuation", inputLabel: '" , "', input: { s: " , " }, expectedOutput: true },
  ],
  approaches: [
    {
      id: "two-pointers",
      name: "In-Place Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Skip non-alphanumeric characters and compare lowercased ends."],
      steps: ["Initialize l = 0, r = n - 1.", "Skip non-alnum chars.", "Compare lowercase pair; return false on mismatch.", "Advance l++, r--."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "s[l]", "s[r]", "action"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "race a car";
        const chars = Array.from(s);
        const sb = new StepBuilder();
        let l = 0;
        let r = chars.length - 1;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { l, r, n: chars.length },
          pointers: { l, r },
          dataStructures: { array: chars, arrayLabel: "s" },
          explanation: `Start two pointers at l = ${l} and r = ${r}.`,
          dryRun: { l, r, "s[l]": chars[l] ?? "-", "s[r]": chars[r] ?? "-", action: "init" },
        });

        while (l < r) {
          while (l < r && !isAlnum(chars[l])) {
            sb.add({
              operation: `Skip s[${l}]`,
              javaLines: [5],
              pythonLines: [5, 6],
              variables: { l, r, char: chars[l] },
              pointers: { l, r },
              dataStructures: { array: chars, arrayLabel: "s" },
              highlights: [{ target: "array", key: l, color: "red", label: "skip" }],
              explanation: `s[${l}] = '${chars[l]}' is non-alphanumeric — advance l.`,
              dryRun: { l, r, "s[l]": chars[l], "s[r]": chars[r], action: "l++" },
            });
            l++;
          }
          while (l < r && !isAlnum(chars[r])) {
            sb.add({
              operation: `Skip s[${r}]`,
              javaLines: [6],
              pythonLines: [7, 8],
              variables: { l, r, char: chars[r] },
              pointers: { l, r },
              dataStructures: { array: chars, arrayLabel: "s" },
              highlights: [{ target: "array", key: r, color: "red", label: "skip" }],
              explanation: `s[${r}] = '${chars[r]}' is non-alphanumeric — move r left.`,
              dryRun: { l, r, "s[l]": chars[l], "s[r]": chars[r], action: "r--" },
            });
            r--;
          }
          const cl = chars[l].toLowerCase();
          const cr = chars[r].toLowerCase();
          if (cl !== cr) {
            sb.add({
              operation: "Mismatch → false",
              javaLines: [7, 8],
              pythonLines: [9, 10],
              variables: { l, r, left: cl, right: cr, result: false },
              pointers: { l, r },
              dataStructures: { array: chars, arrayLabel: "s" },
              highlights: [
                { target: "array", key: l, color: "red", label: cl },
                { target: "array", key: r, color: "red", label: cr },
              ],
              condition: `'${cl}' != '${cr}'`,
              conditionResult: true,
              explanation: `'${cl}' != '${cr}' — not a palindrome, return false.`,
              output: false,
              isOutputStep: true,
              dryRun: { l, r, "s[l]": cl, "s[r]": cr, action: "false" },
            });
            return sb.build();
          }
          sb.add({
            operation: `Match '${cl}' == '${cr}'`,
            javaLines: [7, 10, 11],
            pythonLines: [9, 11, 12],
            variables: { l, r, left: cl, right: cr },
            pointers: { l, r },
            dataStructures: { array: chars, arrayLabel: "s" },
            highlights: [
              { target: "array", key: l, color: "green", label: "ok" },
              { target: "array", key: r, color: "green", label: "ok" },
            ],
            condition: `'${cl}' == '${cr}'`,
            conditionResult: true,
            explanation: `'${cl}' matches '${cr}' — move l right and r left.`,
            isIterationBoundary: true,
            dryRun: { l, r, "s[l]": cl, "s[r]": cr, action: "l++, r--" },
          });
          l++;
          r--;
        }

        sb.add({
          operation: "Return true",
          javaLines: [13],
          pythonLines: [13],
          variables: { l, r, result: true },
          dataStructures: { array: chars, arrayLabel: "s" },
          highlights: chars.map((_, i) => ({ target: "array", key: i, color: "green" as const })),
          explanation: "All mirrored alphanumeric pairs matched — return true.",
          output: true,
          isOutputStep: true,
          dryRun: { l, r, "s[l]": "-", "s[r]": "-", action: "true" },
        });
        return sb.build();
      },
    },
  ],
};
