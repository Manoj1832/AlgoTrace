import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isInterleave(String s1, String s2, String s3) {
        int m = s1.length(), n = s2.length();
        if (m + n != s3.length()) return false;
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;
        for (int i = 0; i <= m; i++) {
            for (int j = 0; j <= n; j++) {
                if (i > 0 && s1.charAt(i - 1) == s3.charAt(i + j - 1)) dp[i][j] |= dp[i - 1][j];
                if (j > 0 && s2.charAt(j - 1) == s3.charAt(i + j - 1)) dp[i][j] |= dp[i][j - 1];
            }
        }
        return dp[m][n];
    }
}`;

const PYTHON = `class Solution:
    def isInterleave(self, s1: str, s2: str, s3: str) -> bool:
        m, n = len(s1), len(s2)
        if m + n != len(s3): return False
        dp = [[False] * (n + 1) for _ in range(m + 1)]
        dp[0][0] = True
        for i in range(m + 1):
            for j in range(n + 1):
                if i > 0 and s1[i - 1] == s3[i + j - 1]: dp[i][j] = dp[i][j] or dp[i - 1][j]
                if j > 0 and s2[j - 1] == s3[i + j - 1]: dp[i][j] = dp[i][j] or dp[i][j - 1]
        return dp[m][n]`;

export const interleavingStringProblem: ProblemDefinition = {
  id: 97,
  slug: "interleaving-string",
  title: "Interleaving String",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Prefix Match DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/interleaving-string/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/interleaving-string/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0097.Interleaving%20String" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/97/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/interleaving-string" },
  ],
  explanation: {
    problem: "Return true if s3 can be formed by interleaving characters of s1 and s2 while preserving each string's relative order.",
    intuition: ["dp[i][j] = true if s1[0..i) and s2[0..j) can form s3[0..i+j).", "Either take s1[i-1] (transition from dp[i-1][j]) or s2[j-1] (from dp[i][j-1]).", "Check len(s1) + len(s2) == len(s3) first."],
    whyItWorks: "Checking both predecessor transitions explores all valid interleavings without exponential branching.",
    commonMistake: ["Forgetting the length equality check causes index errors or false positives."],
    edgeCases: ["Empty s1 or s2"],
    followUps: [{ question: "Optimize space?", answer: "Keep a single rolling 1D boolean array of size n + 1." }],
    hints: ["dp[i][j] depends on top (from s1) and left (from s2)."],
  },
  inputFields: [
    { key: "s1", label: "s1", type: "string", placeholder: "aabcc" },
    { key: "s2", label: "s2", type: "string", placeholder: "dbbca" },
    { key: "s3", label: "s3", type: "string", placeholder: "aadbbcbcac" },
  ],
  validateInput: (input) => (typeof input.s1 === "string" && typeof input.s2 === "string" && typeof input.s3 === "string" ? null : "Provide s1, s2, and s3."),
  examples: [
    { name: "Valid", inputLabel: "aabcc + dbbca → aadbbcbcac", input: { s1: "aabcc", s2: "dbbca", s3: "aadbbcbcac" }, expectedOutput: true },
    { name: "Invalid", inputLabel: "aabcc + dbbca → aadbbbaccc", input: { s1: "aabcc", s2: "dbbca", s3: "aadbbbaccc" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "2d-dp",
      name: "2D Prefix DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Match s3[i+j-1] from either s1[i-1] or s2[j-1]."],
      steps: ["Reject if m + n != len(s3).", "Set dp[0][0] = true.", "Fill dp[i][j] from top/left matching s3[i+j-1]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["row", "dpRow"],
      simulate: (input) => {
        const s1 = typeof input.s1 === "string" ? input.s1 : "aabcc";
        const s2 = typeof input.s2 === "string" ? input.s2 : "dbbca";
        const s3 = typeof input.s3 === "string" ? input.s3 : "aadbbcbcac";
        const m = s1.length, n = s2.length;
        const sb = new StepBuilder();

        if (m + n !== s3.length) {
          sb.add({ operation: "Length mismatch → false", javaLines: [4], pythonLines: [4], variables: { result: false }, dataStructures: { grid: [["F"]], gridTitle: "Length mismatch" }, explanation: `${m} + ${n} != ${s3.length} — return false.`, output: false, isOutputStep: true });
          return sb.build();
        }
        const rowLabels = ['""', ...s1.split("")];
        const colLabels = ['""', ...s2.split("")];
        const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));
        const seen = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));
        dp[0][0] = true;
        seen[0][0] = true;
        const fmt = () => dp.map((r, ri) => r.map((v, ci) => (!seen[ri][ci] ? "·" : v ? "T" : "F")));

        for (let i = 0; i <= m; i++) {
          for (let j = 0; j <= n; j++) {
            if (i === 0 && j === 0) continue;
            seen[i][j] = true;
            const targetCh = s3[i + j - 1];
            const fromTopOk = i > 0 && s1[i - 1] === targetCh && dp[i - 1][j];
            const fromLeftOk = j > 0 && s2[j - 1] === targetCh && dp[i][j - 1];
            dp[i][j] = fromTopOk || fromLeftOk;
            const arrows: { from: [number, number]; to: [number, number]; color: "green" | "yellow"; label: string; dashed?: boolean }[] = [];
            const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
            if (i > 0) {
              const charOk = s1[i - 1] === targetCh;
              arrows.push({ from: [i - 1, j], to: [i, j], color: fromTopOk ? "green" : "yellow", label: fromTopOk ? "s1" : "skip", dashed: !fromTopOk });
              dpChoices.push({ label: `Take s1[${i - 1}]='${s1[i - 1]}'`, value: fromTopOk ? "T" : "F", status: fromTopOk ? "chosen" : charOk ? "skipped" : "blocked", detail: charOk ? `prev=${dp[i - 1][j]}` : `≠'${targetCh}'` });
            }
            if (j > 0) {
              const charOk = s2[j - 1] === targetCh;
              arrows.push({ from: [i, j - 1], to: [i, j], color: fromLeftOk ? "green" : "yellow", label: fromLeftOk ? "s2" : "skip", dashed: !fromLeftOk });
              dpChoices.push({ label: `Take s2[${j - 1}]='${s2[j - 1]}'`, value: fromLeftOk ? "T" : "F", status: fromLeftOk ? "chosen" : charOk ? "skipped" : "blocked", detail: charOk ? `prev=${dp[i][j - 1]}` : `≠'${targetCh}'` });
            }
            sb.add({
              operation: `(${i},${j}) need '${targetCh}' → ${dp[i][j] ? "T" : "F"}`,
              javaLines: [9, 10],
              pythonLines: [9, 10],
              variables: { i, j, need: targetCh, ok: dp[i][j] },
              pointers: { i: Math.max(0, i - 1), j: Math.max(0, j - 1) },
              dataStructures: {
                grid: fmt(),
                gridTitle: `Interleave s3[${i + j - 1}]='${targetCh}'`,
                rowLabels,
                colLabels,
                arrows,
                formula: `s1→${fromTopOk} || s2→${fromLeftOk}`,
                dpChoices,
              },
              highlights: [{ target: "cell", key: `${i},${j}`, color: dp[i][j] ? "green" : "red", label: dp[i][j] ? "T" : "F" }],
              explanation: dp[i][j] ? `Matched '${targetCh}' via ${fromTopOk ? "s1 (top)" : "s2 (left)"}.` : `Neither s1 nor s2 reaches '${targetCh}'.`,
              isIterationBoundary: true,
              dryRun: { row: i, dpRow: dp[i].map((v) => (v ? "T" : ".")).join("") },
            });
          }
        }

        const ans = dp[m][n];
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [13],
          pythonLines: [11],
          variables: { result: ans },
          dataStructures: { grid: fmt(), gridTitle: "Final DP", rowLabels, colLabels },
          highlights: [{ target: "cell", key: `${m},${n}`, color: ans ? "green" : "red", label: ans ? "T" : "F" }],
          explanation: ans ? `"${s3}" is a valid interleaving.` : `"${s3}" cannot be interleaved from "${s1}" and "${s2}".`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
