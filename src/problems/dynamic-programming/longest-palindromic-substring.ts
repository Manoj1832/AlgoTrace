import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String longestPalindrome(String s) {
        int bestL = 0, bestR = 0;
        for (int i = 0; i < s.length(); i++) {
            int l1 = expand(s, i, i), l2 = expand(s, i, i + 1);
            int len = Math.max(l1, l2);
            if (len > bestR - bestL + 1) {
                bestL = i - (len - 1) / 2;
                bestR = i + len / 2;
            }
        }
        return s.substring(bestL, bestR + 1);
    }
    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
        return r - l - 1;
    }
}`;

const PYTHON = `class Solution:
    def longestPalindrome(self, s: str) -> str:
        def expand(l: int, r: int) -> str:
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            return s[l + 1:r]
        best = ""
        for i in range(len(s)):
            best = max(best, expand(i, i), expand(i, i + 1), key=len)
        return best`;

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
    intuition: ["Every palindrome expands symmetrically around its center.", "Check both odd center (i, i) and even center (i, i + 1) at each index.", "Keep track of the longest window found."],
    whyItWorks: "Checking all 2n - 1 centers finds the global longest palindrome in O(n²) time and O(1) space.",
    commonMistake: ["Only checking odd centers misses even-length palindromes like 'bb' in 'cbbd'."],
    edgeCases: ["Single character returns itself", "Even palindrome 'cbbd' → 'bb'"],
    followUps: [{ question: "Linear-time algorithm?", answer: "Manacher's algorithm runs in O(n)." }],
    hints: ["Expand outward from (i, i) and (i, i + 1) at every index."],
  },
  inputFields: [{ key: "s", label: "s", type: "string", placeholder: "babad" }],
  validateInput: (input) => (typeof input.s === "string" && input.s.length > 0 ? null : "Enter a non-empty string."),
  examples: [
    { name: "babad", inputLabel: '"babad"', input: { s: "babad" }, expectedOutput: "bab" },
    { name: "cbbd", inputLabel: '"cbbd"', input: { s: "cbbd" }, expectedOutput: "bb" },
  ],
  approaches: [
    {
      id: "expand-center",
      name: "Expand Around Center",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      intuition: ["Expand odd and even centers at every index."],
      steps: ["For each i, expand (i, i) and (i, i+1).", "Update best span if longer.", "Return s[bestL..bestR]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["center", "odd", "even", "best"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "babad";
        const chars = Array.from(s);
        const expand = (l: number, r: number) => {
          while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
          return r - l - 1;
        };
        let bestL = 0, bestR = 0;
        const sb = new StepBuilder();

        for (let i = 0; i < s.length; i++) {
          const l1 = expand(i, i), l2 = expand(i, i + 1);
          const len = Math.max(l1, l2);
          if (len > bestR - bestL + 1) {
            bestL = i - Math.floor((len - 1) / 2);
            bestR = i + Math.floor(len / 2);
          }
          const bestStr = s.slice(bestL, bestR + 1);
          sb.add({
            operation: `Center i=${i} → best "${bestStr}"`,
            javaLines: [5, 6, 7],
            pythonLines: [9],
            variables: { i, oddLen: l1, evenLen: l2, bestLen: bestStr.length },
            pointers: { l: bestL, r: bestR },
            dataStructures: { array: chars, arrayLabel: "s", windowRange: [bestL, bestR], ans: bestStr },
            highlights: [{ target: "array", key: i, color: "purple", label: "mid" }],
            explanation: `Center ${i} ('${s[i]}'): odd=${l1}, even=${l2}. Best = "${bestStr}".`,
            isIterationBoundary: true,
            dryRun: { center: i, odd: l1, even: l2, best: bestStr },
          });
        }

        const result = s.slice(bestL, bestR + 1);
        sb.add({
          operation: `Return "${result}"`,
          javaLines: [12],
          pythonLines: [10],
          variables: { result },
          dataStructures: { array: chars, arrayLabel: "s", windowRange: [bestL, bestR], ans: result },
          explanation: `Longest palindromic substring is "${result}".`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
