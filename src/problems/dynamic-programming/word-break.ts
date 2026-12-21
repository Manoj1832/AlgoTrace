import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}`;

const PYTHON = `class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        words = set(wordDict)
        dp = [True] + [False] * len(s)
        for i in range(1, len(s) + 1):
            for j in range(i):
                if dp[j] and s[j:i] in words:
                    dp[i] = True
                    break
        return dp[len(s)]`;

export const wordBreakProblem: ProblemDefinition = {
  id: 139,
  slug: "word-break",
  title: "Word Break",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Prefix Boolean DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/word-break/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/word-break/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0139.Word%20Break" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/139/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/word-break" },
  ],
  explanation: {
    problem: "Return true if string s can be segmented into a space-separated sequence of one or more dictionary words.",
    intuition: ["dp[i] is true when prefix s[0..i) can be formed from wordDict.", "Base case dp[0] = true (empty prefix).", "Set dp[i] = true if some split j < i has dp[j] == true and s[j..i) is in dict."],
    whyItWorks: "Reuses solved prefixes instead of exponentially re-branching.",
    commonMistake: ["Greedy matching fails on inputs like s='cars', dict=['car','ca','rs']."],
    edgeCases: ["Dictionary words may be reused multiple times"],
    followUps: [{ question: "Return all valid sentences?", answer: "Memoized DFS / backtracking (LeetCode 140)." }],
    hints: ["Check all splits j < i where dp[j] is true and s[j:i] is in dict."],
  },
  inputFields: [
    { key: "s", label: "s", type: "string", placeholder: "leetcode" },
    { key: "wordDict", label: "wordDict (JSON)", type: "string-array", placeholder: '["leet","code"]' },
  ],
  validateInput: (input) => (typeof input.s === "string" && Array.isArray(input.wordDict) ? null : "Provide string s and wordDict array."),
  examples: [
    { name: "Valid", inputLabel: 's="leetcode", ["leet","code"]', input: { s: "leetcode", wordDict: ["leet", "code"] }, expectedOutput: true },
    { name: "Invalid", inputLabel: 's="catsandog", ["cats","dog","sand","and","cat"]', input: { s: "catsandog", wordDict: ["cats", "dog", "sand", "and", "cat"] }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "prefix-dp",
      name: "Prefix Boolean DP",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n + dict)",
      intuition: ["dp[i] = true if prefix s[0..i) splits cleanly into dict words."],
      steps: ["Set dp[0] = true.", "For i = 1..n, find any j < i with dp[j] and s[j..i) in dict.", "Return dp[n]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "split", "word", "dp[i]"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "leetcode";
        const dict = new Set((Array.isArray(input.wordDict) ? input.wordDict : ["leet", "code"]).map(String));
        const dp: boolean[] = Array(s.length + 1).fill(false);
        dp[0] = true;
        const sb = new StepBuilder();

        sb.add({
          operation: "Base case dp[0] = true",
          javaLines: [4, 5],
          pythonLines: [4],
          variables: { n: s.length },
          dataStructures: { dp: dp.map((v) => (v ? "T" : "F")), dpLabel: "dp[prefix]", formula: "dp[0] = true" },
          highlights: [{ target: "dp", key: 0, color: "purple", label: "base" }],
          explanation: "Empty prefix s[0..0) is always segmentable.",
          dryRun: { i: 0, split: "-", word: '""', "dp[i]": "T" },
        });

        for (let i = 1; i <= s.length; i++) {
          let hitJ = -1;
          for (let j = 0; j < i; j++) {
            if (dp[j] && dict.has(s.slice(j, i))) {
              dp[i] = true;
              hitJ = j;
              break;
            }
          }
          sb.add({
            operation: dp[i] ? `dp[${i}]=T via "${s.slice(hitJ, i)}"` : `dp[${i}]=F`,
            javaLines: dp[i] ? [8, 9] : [8],
            pythonLines: dp[i] ? [7, 8] : [7],
            variables: { i, prefix: s.slice(0, i), split: hitJ, val: dp[i] },
            pointers: { i: Math.max(0, i - 1) },
            dataStructures: {
              dp: dp.map((v) => (v ? "T" : "F")),
              dpLabel: "dp[prefix]",
              formula: dp[i] ? `dp[${hitJ}] && "${s.slice(hitJ, i)}" ∈ dict` : `no valid split for "${s.slice(0, i)}"`,
            },
            highlights: [
              { target: "dp", key: i, color: dp[i] ? "green" : "red", label: dp[i] ? "T" : "F" },
              ...(hitJ >= 0 ? [{ target: "dp", key: hitJ, color: "yellow" as const, label: "j" }] : []),
            ],
            explanation: dp[i] ? `dp[${hitJ}]=true and "${s.slice(hitJ, i)}" is in dict → dp[${i}]=true.` : `No split works for prefix "${s.slice(0, i)}".`,
            isIterationBoundary: true,
            dryRun: { i, split: hitJ >= 0 ? hitJ : "-", word: hitJ >= 0 ? s.slice(hitJ, i) : "-", "dp[i]": dp[i] ? "T" : "F" },
          });
        }

        const result = dp[s.length];
        sb.add({
          operation: `Return dp[${s.length}] = ${result}`,
          javaLines: [14],
          pythonLines: [10],
          variables: { result },
          dataStructures: { dp: dp.map((v) => (v ? "T" : "F")), dpLabel: "dp[prefix]" },
          highlights: [{ target: "dp", key: s.length, color: result ? "green" : "red", label: "ans" }],
          explanation: result ? `"${s}" can be segmented using wordDict.` : `"${s}" cannot be segmented.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
