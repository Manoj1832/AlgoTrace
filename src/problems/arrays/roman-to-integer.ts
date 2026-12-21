import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int romanToInt(String s) {
        Map<Character, Integer> val = Map.of('I',1,'V',5,'X',10,'L',50,'C',100,'D',500,'M',1000);
        int sum = 0;
        for (int i = 0; i < s.length(); i++) {
            int cur = val.get(s.charAt(i));
            int nxt = i + 1 < s.length() ? val.get(s.charAt(i + 1)) : 0;
            sum += cur < nxt ? -cur : cur;
        }
        return sum;
    }
}`;

const PYTHON = `class Solution:
    def romanToInt(self, s: str) -> int:
        val = {"I":1,"V":5,"X":10,"L":50,"C":100,"D":500,"M":1000}
        total = 0
        for i, ch in enumerate(s):
            cur = val[ch]
            nxt = val[s[i + 1]] if i + 1 < len(s) else 0
            total += -cur if cur < nxt else cur
        return total`;

const RVAL: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export const romanToIntProblem: ProblemDefinition = {
  id: 13,
  slug: "roman-to-integer",
  title: "Roman to Integer",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Lookahead Sign Rule",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/roman-to-integer/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/roman-to-integer/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0013.Roman%20to%20Integer" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/13/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/roman-to-integer" },
  ],
  explanation: {
    problem: "Convert a Roman numeral string into its integer value.",
    intuition: ["If the current symbol is smaller than the next symbol, subtract it (e.g. IV = -1 + 5).", "Otherwise add it.", "Accumulate left to right in one pass."],
    whyItWorks: "Every subtractive pair (IV, IX, XL, XC, CD, CM) places a smaller value immediately before a larger one.",
    commonMistake: ["Out-of-bounds read on s.charAt(i + 1) at the last character."],
    edgeCases: ["Single symbol", "Complex numeral 'MCMXCIV' → 1994"],
    followUps: [{ question: "Reverse problem?", answer: "Greedy denomination table (Integer to Roman, #12)." }],
    hints: ["Subtract cur if cur < next; otherwise add cur."],
  },
  inputFields: [{ key: "s", label: "roman", type: "string", placeholder: "MCMXCIV" }],
  validateInput: (input) => (typeof input.s === "string" && /^[IVXLCDM]+$/.test(input.s) ? null : "Enter valid Roman numeral."),
  examples: [
    { name: "MCMXCIV", inputLabel: '"MCMXCIV"', input: { s: "MCMXCIV" }, expectedOutput: 1994 },
    { name: "LVIII", inputLabel: '"LVIII"', input: { s: "LVIII" }, expectedOutput: 58 },
  ],
  approaches: [
    {
      id: "lookahead",
      name: "Lookahead Sign",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Subtract when smaller than right neighbor, else add."],
      steps: ["Read cur and nxt.", "Add -cur if cur < nxt else +cur."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "ch", "sign", "sum"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "MCMXCIV";
        const chars = Array.from(s);
        let sum = 0;
        const sb = new StepBuilder();

        for (let i = 0; i < s.length; i++) {
          const cur = RVAL[s[i]];
          const nxt = i + 1 < s.length ? RVAL[s[i + 1]] : 0;
          const sub = cur < nxt;
          sum += sub ? -cur : cur;
          sb.add({
            operation: sub ? `-${cur} ('${s[i]}')` : `+${cur} ('${s[i]}')`,
            javaLines: [8],
            pythonLines: [8],
            variables: { i, ch: s[i], cur, nxt, sum },
            pointers: { i },
            dataStructures: { array: chars, arrayLabel: "roman" },
            highlights: [{ target: "array", key: i, color: sub ? "red" : "green", label: sub ? `-${cur}` : `+${cur}` }],
            explanation: sub ? `${cur} < ${nxt} → subtract ${cur}. sum = ${sum}.` : `${cur} >= ${nxt} → add ${cur}. sum = ${sum}.`,
            isIterationBoundary: true,
            dryRun: { i, ch: s[i], sign: sub ? `-${cur}` : `+${cur}`, sum },
          });
        }

        sb.add({ operation: `Return ${sum}`, javaLines: [10], pythonLines: [9], variables: { result: sum }, dataStructures: { array: chars, arrayLabel: "roman" }, explanation: `"${s}" = ${sum}.`, output: sum, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
