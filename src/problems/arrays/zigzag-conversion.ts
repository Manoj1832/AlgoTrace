import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) return s;
        StringBuilder[] rows = new StringBuilder[numRows];
        for (int i = 0; i < numRows; i++) rows[i] = new StringBuilder();
        int r = 0, step = 1;
        for (char c : s.toCharArray()) {
            rows[r].append(c);
            if (r == 0) step = 1;
            else if (r == numRows - 1) step = -1;
            r += step;
        }
        StringBuilder res = new StringBuilder();
        for (StringBuilder row : rows) res.append(row);
        return res.toString();
    }
}`;

const PYTHON = `class Solution:
    def convert(self, s: str, numRows: int) -> str:
        if numRows == 1 or numRows >= len(s): return s
        rows = [""] * numRows
        r, step = 0, 1
        for c in s:
            rows[r] += c
            if r == 0: step = 1
            elif r == numRows - 1: step = -1
            r += step
        return "".join(rows)`;

export const zigzagConversionProblem: ProblemDefinition = {
  id: 6,
  slug: "zigzag-conversion",
  title: "Zigzag Conversion",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Row Bounce Simulation",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/zigzag-conversion/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/zigzag-conversion/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0006.Zigzag%20Conversion" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/6/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/zigzag-conversion" },
  ],
  explanation: {
    problem: "Write string s in a zigzag pattern across numRows rows, then read row by row.",
    intuition: ["Maintain numRows string buffers and a bouncing row pointer r.", "Flip direction step between +1 and -1 at row 0 and row numRows - 1.", "Concatenate all rows at the end."],
    whyItWorks: "Only the row index matters when reading row-by-row; column spacing is unnecessary.",
    commonMistake: ["Forgetting the numRows == 1 guard pushes r out of bounds."],
    edgeCases: ["numRows == 1 or >= len(s) returns s unchanged"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(n) space." }],
    hints: ["Bounce row index between 0 and numRows - 1 flipping step."],
  },
  inputFields: [
    { key: "s", label: "s", type: "string", placeholder: "PAYPALISHIRING" },
    { key: "numRows", label: "numRows", type: "number", placeholder: "3" },
  ],
  validateInput: (input) => (typeof input.s === "string" && Number(input.numRows) >= 1 ? null : "Provide s and numRows >= 1."),
  examples: [
    { name: "3 Rows", inputLabel: '"PAYPALISHIRING", rows=3', input: { s: "PAYPALISHIRING", numRows: 3 }, expectedOutput: "PAHNAPLSIIGYIR" },
    { name: "4 Rows", inputLabel: '"PAYPALISHIRING", rows=4', input: { s: "PAYPALISHIRING", numRows: 4 }, expectedOutput: "PINALSIGYAHRPI" },
  ],
  approaches: [
    {
      id: "row-bounce",
      name: "Row Buffers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Bounce row pointer between top and bottom appending characters."],
      steps: ["Create numRows buffers.", "Append each char to rows[r], flip direction at edges.", "Join all rows."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "ch", "row", "dir"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "PAYPALISHIRING";
        const numRows = Number(input.numRows ?? 3);
        const sb = new StepBuilder();
        if (numRows === 1 || numRows >= s.length) {
          sb.add({ operation: "Unchanged", javaLines: [3], pythonLines: [3], variables: { result: s }, dataStructures: { array: Array.from(s), arrayLabel: "s", ans: s }, explanation: "numRows = 1 or >= length — return s unchanged.", output: s, isOutputStep: true });
          return sb.build();
        }
        const rows = Array(numRows).fill("");
        let r = 0, step = 1;
        for (let i = 0; i < s.length; i++) {
          rows[r] += s[i];
          const curR = r;
          if (r === 0) step = 1;
          else if (r === numRows - 1) step = -1;
          sb.add({
            operation: `'${s[i]}' → row ${curR}`,
            javaLines: [8, 11],
            pythonLines: [7, 10],
            variables: { i, ch: s[i], row: curR, dir: step === 1 ? "↓" : "↑" },
            pointers: { i },
            dataStructures: { array: [...rows], arrayLabel: "zigzag rows" },
            highlights: [{ target: "array", key: curR, color: "blue", label: s[i] }],
            explanation: `Appended '${s[i]}' to row ${curR}, next direction ${step === 1 ? "down" : "up"}.`,
            isIterationBoundary: true,
            dryRun: { i, ch: s[i], row: curR, dir: step === 1 ? "↓" : "↑" },
          });
          r += step;
        }
        const result = rows.join("");
        sb.add({ operation: `Join → "${result}"`, javaLines: [15], pythonLines: [11], variables: { result }, dataStructures: { array: [...rows], arrayLabel: "zigzag rows", ans: result }, explanation: `Joined rows: "${result}".`, output: result, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
