import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1.charAt(i - 1) == word2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
            }
        }
        return dp[m][n];
    }
}`;

const PYTHON = `class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m + 1): dp[i][0] = i
        for j in range(n + 1): dp[0][j] = j
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if word1[i - 1] == word2[j - 1]: dp[i][j] = dp[i - 1][j - 1]
                else: dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]`;

export const editDistanceProblem: ProblemDefinition = {
  id: 72,
  slug: "edit-distance",
  title: "Edit Distance",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Levenshtein DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/edit-distance/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/edit-distance/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0072.Edit%20Distance" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/72/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/edit-distance" },
  ],
  explanation: {
    problem: "Return the minimum number of operations (insert, delete, replace) required to convert word1 into word2.",
    intuition: ["dp[i][j] = min edits converting word1[0..i) to word2[0..j).", "If chars match, copy diagonal dp[i-1][j-1] with 0 cost.", "Otherwise take 1 + min(replace, delete, insert)."],
    whyItWorks: "Every final edit corresponds directly to one of the three predecessor states (diagonal, up, left).",
    commonMistake: ["Forgetting to initialize row 0 (j insertions) and column 0 (i deletions)."],
    edgeCases: ["Empty string requires length of the other string"],
    followUps: [{ question: "Optimize space?", answer: "Keep only two rolling rows (O(min(m, n)))." }],
    hints: ["Match copies diagonal; mismatch takes 1 + min(diag, up, left)."],
  },
  inputFields: [
    { key: "word1", label: "word1", type: "string", placeholder: "horse" },
    { key: "word2", label: "word2", type: "string", placeholder: "ros" },
  ],
  validateInput: (input) => (typeof input.word1 === "string" && typeof input.word2 === "string" ? null : "Provide two strings."),
  examples: [
    { name: "horse → ros (3)", inputLabel: '"horse" → "ros"', input: { word1: "horse", word2: "ros" }, expectedOutput: 3 },
    { name: "Identical (0)", inputLabel: '"abc" → "abc"', input: { word1: "abc", word2: "abc" }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "levenshtein-dp",
      name: "2D Edit DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Compare prefixes using replace/delete/insert transitions."],
      steps: ["Initialize row 0 and col 0.", "Fill table using diagonal match or 1 + min(diag, up, left).", "Return dp[m][n]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["row", "char", "dpRow"],
      simulate: (input) => {
        const w1 = typeof input.word1 === "string" ? input.word1 : "horse";
        const w2 = typeof input.word2 === "string" ? input.word2 : "ros";
        const m = w1.length, n = w2.length;
        const rowLabels = ['""', ...w1.split("")];
        const colLabels = ['""', ...w2.split("")];
        const dp: (number | string)[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill("·"));
        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;
        const sb = new StepBuilder();

        sb.add({
          operation: "Initialize base row & col",
          javaLines: [5, 6],
          pythonLines: [5, 6],
          variables: { m, n },
          dataStructures: {
            grid: dp.map((r) => [...r]),
            gridTitle: `Edit Distance ("${w1}" → "${w2}")`,
            rowLabels,
            colLabels,
            formula: "dp[i][0]=i, dp[0][j]=j",
          },
          explanation: "Base cases: converting to/from empty string takes pure inserts/deletes.",
          dryRun: { row: 0, char: '""', dpRow: JSON.stringify(dp[0]) },
        });

        for (let i = 1; i <= m; i++) {
          for (let j = 1; j <= n; j++) {
            const match = w1[i - 1] === w2[j - 1];
            const rep = Number(dp[i - 1][j - 1]);
            const del = Number(dp[i - 1][j]);
            const ins = Number(dp[i][j - 1]);
            const arrows: { from: [number, number]; to: [number, number]; color: "green" | "yellow"; label: string; dashed?: boolean }[] = [];
            const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
            let formula = "";
            if (match) {
              dp[i][j] = rep;
              formula = `match '${w1[i - 1]}' → dp[${i - 1}][${j - 1}] = ${rep}`;
              arrows.push({ from: [i - 1, j - 1], to: [i, j], color: "green", label: "+0" });
              dpChoices.push({ label: "Match ↘", value: `${rep}+0=${rep}`, status: "chosen", detail: `'${w1[i - 1]}'=='${w2[j - 1]}'` });
            } else {
              const mn = Math.min(rep, del, ins);
              dp[i][j] = 1 + mn;
              formula = `1 + min(${rep},${del},${ins}) = ${dp[i][j]}`;
              arrows.push({ from: [i - 1, j - 1], to: [i, j], color: rep === mn ? "green" : "yellow", label: rep === mn ? "rep+1" : "skip", dashed: rep !== mn });
              arrows.push({ from: [i - 1, j], to: [i, j], color: del === mn ? "green" : "yellow", label: del === mn ? "del+1" : "skip", dashed: del !== mn });
              arrows.push({ from: [i, j - 1], to: [i, j], color: ins === mn ? "green" : "yellow", label: ins === mn ? "ins+1" : "skip", dashed: ins !== mn });
              dpChoices.push({ label: "Replace ↘", value: `${rep}+1=${rep + 1}`, status: rep === mn ? "chosen" : "skipped" });
              dpChoices.push({ label: "Delete ↓", value: `${del}+1=${del + 1}`, status: del === mn ? "chosen" : "skipped" });
              dpChoices.push({ label: "Insert →", value: `${ins}+1=${ins + 1}`, status: ins === mn ? "chosen" : "skipped" });
            }
            sb.add({
              operation: `(${i},${j}) '${w1[i - 1]}' vs '${w2[j - 1]}' → ${dp[i][j]}`,
              javaLines: [match ? 9 : 10],
              pythonLines: [match ? 9 : 10],
              variables: { i, j, w1Char: w1[i - 1], w2Char: w2[j - 1], cost: dp[i][j] },
              pointers: { i: i - 1, j: j - 1 },
              dataStructures: {
                grid: dp.map((r) => [...r]),
                gridTitle: `Edit DP ("${w1}" → "${w2}")`,
                rowLabels,
                colLabels,
                arrows,
                formula,
                dpChoices,
              },
              highlights: [{ target: "cell", key: `${i},${j}`, color: match ? "green" : "blue", label: String(dp[i][j]) }],
              explanation: match ? `Same char '${w1[i - 1]}' — copy diagonal (${rep}).` : `Mismatch '${w1[i - 1]}' vs '${w2[j - 1]}' — ${formula}.`,
              isIterationBoundary: true,
              dryRun: { row: i, char: `${w1[i - 1]}/${w2[j - 1]}`, dpRow: String(dp[i][j]) },
            });
          }
        }

        const ans = Number(dp[m][n]);
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [13],
          pythonLines: [11],
          variables: { result: ans },
          dataStructures: { grid: dp, gridTitle: "Final Edit DP", rowLabels, colLabels, formula: `edits = ${ans}` },
          highlights: [{ target: "cell", key: `${m},${n}`, color: "green", label: String(ans) }],
          explanation: `Minimum edits from "${w1}" to "${w2}" is ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
