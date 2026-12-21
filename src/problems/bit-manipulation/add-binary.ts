import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String addBinary(String a, String b) {
        StringBuilder sb = new StringBuilder();
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            sb.append(sum & 1);
            carry = sum >> 1;
        }
        return sb.reverse().toString();
    }
}`;

const PYTHON = `class Solution:
    def addBinary(self, a: str, b: str) -> str:
        i, j, carry = len(a) - 1, len(b) - 1, 0
        out: list[str] = []
        while i >= 0 or j >= 0 or carry:
            s = carry
            if i >= 0: s += int(a[i]); i -= 1
            if j >= 0: s += int(b[j]); j -= 1
            out.append(str(s & 1))
            carry = s >> 1
        return "".join(reversed(out))`;

export const addBinaryProblem: ProblemDefinition = {
  id: 67,
  slug: "add-binary",
  title: "Add Binary",
  difficulty: "Easy",
  category: "bit-manipulation",
  pattern: "Right-to-Left Carry Addition",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/add-binary/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/add-binary/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0067.Add%20Binary" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/67/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/add-binary" },
  ],
  explanation: {
    problem: "Given two binary strings a and b, return their sum as a binary string.",
    intuition: ["Walk both strings from the right edge with a carry.", "At each bit: sum = carry + bitA + bitB, write (sum & 1), carry = (sum >> 1).", "Reverse the accumulated bits at the end."],
    whyItWorks: "Works identically to elementary base-2 column addition and handles arbitrary string lengths without overflow.",
    commonMistake: ["Parsing strings as int overflows for inputs longer than 31 bits."],
    edgeCases: ["Final carry creates a new leading '1' (e.g., '11' + '1' = '100')"],
    followUps: [{ question: "Why not use Integer.parseInt?", answer: "Binary strings can be up to 10^4 bits long." }],
    hints: ["Add from right to left keeping a carry bit."],
  },
  inputFields: [
    { key: "a", label: "a (binary)", type: "string", placeholder: "1010" },
    { key: "b", label: "b (binary)", type: "string", placeholder: "1011" },
  ],
  validateInput: (input) => (typeof input.a === "string" && typeof input.b === "string" ? null : "Provide binary strings a and b."),
  examples: [
    { name: "Standard", inputLabel: '"1010" + "1011"', input: { a: "1010", b: "1011" }, expectedOutput: "10101" },
    { name: "Carry Out", inputLabel: '"11" + "1"', input: { a: "11", b: "1" }, expectedOutput: "100" },
  ],
  approaches: [
    {
      id: "carry-add",
      name: "Bit Carry Addition",
      isOptimal: true,
      timeComplexity: "O(max(|a|, |b|))",
      spaceComplexity: "O(max(|a|, |b|))",
      intuition: ["Add bits from right to left tracking carry."],
      steps: ["Init i, j at string ends, carry = 0.", "Sum available bits + carry.", "Append sum & 1, carry = sum >> 1.", "Reverse output."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "j", "sum", "bit", "carry"],
      simulate: (input) => {
        const a = typeof input.a === "string" ? input.a : "1010";
        const b = typeof input.b === "string" ? input.b : "1011";
        let i = a.length - 1, j = b.length - 1, carry = 0;
        const out: string[] = [];
        const sb = new StepBuilder();

        while (i >= 0 || j >= 0 || carry > 0) {
          const ba = i >= 0 ? Number(a[i]) : 0;
          const bb = j >= 0 ? Number(b[j]) : 0;
          const sum = carry + ba + bb;
          const bit = sum & 1;
          const nextCarry = sum >> 1;
          out.push(String(bit));
          sb.add({
            operation: `${ba} + ${bb} + c(${carry}) = ${sum} → bit ${bit}`,
            javaLines: [6, 9, 10],
            pythonLines: [6, 9, 10],
            variables: { i, j, sum, bit, carry: nextCarry },
            pointers: { ...(i >= 0 ? { i } : {}), ...(j >= 0 ? { j } : {}) },
            dataStructures: { array: [...out].reverse(), arrayLabel: "sum bits", ans: [...out].reverse().join("") },
            explanation: `Column sum ${sum} writes bit ${bit} and carries ${nextCarry}.`,
            isIterationBoundary: true,
            dryRun: { i, j, sum, bit, carry: nextCarry },
          });
          i--; j--; carry = nextCarry;
        }

        const result = [...out].reverse().join("");
        sb.add({
          operation: `Return "${result}"`,
          javaLines: [12],
          pythonLines: [11],
          variables: { result },
          dataStructures: { array: Array.from(result), arrayLabel: "result", ans: result },
          explanation: `"${a}" + "${b}" = "${result}".`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
