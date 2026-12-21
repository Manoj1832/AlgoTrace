import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String intToRoman(int num) {
        int[] vals = {1000,900,500,400,100,90,50,40,10,9,5,4,1};
        String[] syms = {"M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"};
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < vals.length; i++) {
            while (num >= vals[i]) {
                num -= vals[i];
                sb.append(syms[i]);
            }
        }
        return sb.toString();
    }
}`;

const PYTHON = `class Solution:
    def intToRoman(self, num: int) -> str:
        table = [(1000,"M"),(900,"CM"),(500,"D"),(400,"CD"),(100,"C"),(90,"XC"),
                 (50,"L"),(40,"XL"),(10,"X"),(9,"IX"),(5,"V"),(4,"IV"),(1,"I")]
        out: list[str] = []
        for v, sym in table:
            while num >= v:
                num -= v; out.append(sym)
        return "".join(out)`;

const TABLE: [number, string][] = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];

export const intToRomanProblem: ProblemDefinition = {
  id: 12,
  slug: "integer-to-roman",
  title: "Integer to Roman",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Greedy Value Table",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/integer-to-roman/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/integer-to-roman/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0012.Integer%20to%20Roman" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/12/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/integer-to-roman" },
  ],
  explanation: {
    problem: "Convert a positive integer (1–3999) to its Roman numeral string.",
    intuition: ["Store all 13 standard + subtractive symbols in descending value order.", "Repeatedly subtract the largest value <= num and append its symbol.", "Terminate when num reaches 0."],
    whyItWorks: "Including subtractive pairs directly in the table makes greedy selection exact.",
    commonMistake: ["Leaving out CM, CD, XC, XL, IX, IV emits invalid forms like 'IIII'."],
    edgeCases: ["3999 → 'MMMCMXCIX'"],
    followUps: [{ question: "Time complexity?", answer: "O(1) since input is bounded to 3999." }],
    hints: ["Greedily subtract from a 13-entry descending table including IV, IX, XL, XC, CD, CM."],
  },
  inputFields: [{ key: "num", label: "num (1..3999)", type: "number", placeholder: "1994" }],
  validateInput: (input) => (Number(input.num) >= 1 && Number(input.num) <= 3999 ? null : "Enter 1..3999."),
  examples: [
    { name: "1994", inputLabel: "num = 1994", input: { num: 1994 }, expectedOutput: "MCMXCIV" },
    { name: "58", inputLabel: "num = 58", input: { num: 58 }, expectedOutput: "LVIII" },
  ],
  approaches: [
    {
      id: "greedy-table",
      name: "Greedy Table",
      isOptimal: true,
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      intuition: ["Subtract the largest matching Roman token repeatedly."],
      steps: ["Loop through descending value/symbol pairs.", "While num >= val: subtract val and append sym."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["val", "sym", "rem"],
      simulate: (input) => {
        let num = Number(input.num ?? 1994);
        let out = "";
        const sb = new StepBuilder();

        for (const [v, sym] of TABLE) {
          while (num >= v) {
            num -= v;
            out += sym;
            sb.add({
              operation: `-${v} → append "${sym}"`,
              javaLines: [8, 9],
              pythonLines: [8],
              variables: { val: v, sym, rem: num },
              dataStructures: { array: Array.from(out), arrayLabel: "roman", ans: out },
              explanation: `Subtract ${v}, append "${sym}". Remaining = ${num}.`,
              isIterationBoundary: true,
              dryRun: { val: v, sym, rem: num },
            });
          }
        }

        sb.add({ operation: `Return "${out}"`, javaLines: [12], pythonLines: [9], variables: { result: out }, dataStructures: { array: Array.from(out), arrayLabel: "roman", ans: out }, explanation: `Converted to "${out}".`, output: out, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
