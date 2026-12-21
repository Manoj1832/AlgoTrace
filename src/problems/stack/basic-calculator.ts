import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int calculate(String s) {
        Deque<Integer> st = new ArrayDeque<>();
        int res = 0, num = 0, sign = 1;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+') { res += sign * num; num = 0; sign = 1; }
            else if (c == '-') { res += sign * num; num = 0; sign = -1; }
            else if (c == '(') { st.push(res); st.push(sign); res = 0; sign = 1; }
            else if (c == ')') { res += sign * num; num = 0; res = st.pop() * res + st.pop(); }
        }
        return res + sign * num;
    }
}`;

const PYTHON = `class Solution:
    def calculate(self, s: str) -> int:
        st: list[int] = []
        res, num, sign = 0, 0, 1
        for c in s:
            if c.isdigit(): num = num * 10 + int(c)
            elif c == '+': res += sign * num; num = 0; sign = 1
            elif c == '-': res += sign * num; num = 0; sign = -1
            elif c == '(': st.extend([res, sign]); res, sign = 0, 1
            elif c == ')':
                res += sign * num; num = 0
                res = st.pop() * res + st.pop()
        return res + sign * num`;

export const basicCalculatorProblem: ProblemDefinition = {
  id: 224,
  slug: "basic-calculator",
  title: "Basic Calculator",
  difficulty: "Hard",
  category: "stack",
  pattern: "Sign & Context Stack",
  visualizer: "stack",
  leetcodeUrl: "https://leetcode.com/problems/basic-calculator/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/basic-calculator/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0224.Basic%20Calculator" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/224/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/basic-calculator" },
  ],
  explanation: {
    problem: "Evaluate a valid arithmetic expression containing digits, '+', '-', '(', ')', and spaces.",
    intuition: [
      "Track running total res, current number num, and current sign (+1 or -1).",
      "On '(', push res and sign onto the stack and reset them for the sub-expression.",
      "On ')', finish the sub-expression and restore: res = prevSign * res + prevRes.",
    ],
    whyItWorks: "Parentheses simply nest (res, sign) frames; a stack saves and restores outer context in O(1).",
    commonMistake: ["Forgetting to add the trailing sign * num after the loop ends."],
    edgeCases: ["Leading unary minus like '-(2+3)' → -5", "Multi-digit numbers and extra spaces"],
    followUps: [{ question: "How do you support * and / without parentheses?", answer: "Track lastTerm separately (LeetCode 227 Basic Calculator II)." }],
    hints: ["On '(', push both res and sign onto the stack."],
  },
  inputFields: [{ key: "s", label: "expression", type: "string", placeholder: "(1+(4+5+2)-3)+(6+8)" }],
  validateInput: (input) => (typeof input.s === "string" ? null : "Enter a valid expression string."),
  examples: [
    { name: "Nested", inputLabel: '"(1+(4+5+2)-3)+(6+8)"', input: { s: "(1+(4+5+2)-3)+(6+8)" }, expectedOutput: 23 },
    { name: "Unary", inputLabel: '"-(2+3)"', input: { s: "-(2+3)" }, expectedOutput: -5 },
    { name: "Simple", inputLabel: '"1 + 1"', input: { s: "1 + 1" }, expectedOutput: 2 },
  ],
  approaches: [
    {
      id: "sign-stack",
      name: "Sign & Context Stack",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(depth)",
      intuition: ["Save (res, sign) on '(' and restore on ')'."],
      steps: ["Accumulate digits into num.", "On +/- fold sign*num into res and update sign.", "Push context on '(', pop and combine on ')'."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["ch", "num", "sign", "res"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "(1+(4+5+2)-3)+(6+8)";
        const chars = Array.from(s);
        const st: number[] = [];
        let res = 0, num = 0, sign = 1;
        const sb = new StepBuilder();

        for (let i = 0; i < chars.length; i++) {
          const c = chars[i];
          if (c === " ") continue;
          if (c >= "0" && c <= "9") {
            num = num * 10 + Number(c);
          } else if (c === "+") {
            res += sign * num; num = 0; sign = 1;
          } else if (c === "-") {
            res += sign * num; num = 0; sign = -1;
          } else if (c === "(") {
            st.push(res); st.push(sign); res = 0; sign = 1;
          } else if (c === ")") {
            res += sign * num; num = 0;
            const prevSign = st.pop()!;
            const prevRes = st.pop()!;
            res = prevSign * res + prevRes;
          }
          sb.add({
            operation: c === "(" ? "Save context" : c === ")" ? "Restore context" : `Read '${c}'`,
            javaLines: [c === "(" ? 10 : c === ")" ? 11 : c === "+" ? 8 : c === "-" ? 9 : 7],
            pythonLines: [c === "(" ? 9 : c === ")" ? 12 : c === "+" ? 7 : c === "-" ? 8 : 6],
            variables: { i, ch: c, num, sign, res },
            pointers: { i },
            dataStructures: { chars, stack: [...st], stackTitle: "Context Stack (res, sign)" },
            highlights: [{ target: "array", key: i, color: c === "(" || c === ")" ? "purple" : "blue", label: c }],
            explanation: `After '${c}': num=${num}, sign=${sign > 0 ? "+1" : "-1"}, res=${res}.`,
            isIterationBoundary: c === "(" || c === ")" || c === "+" || c === "-",
            dryRun: { ch: c, num, sign, res },
          });
        }

        const result = res + sign * num;
        sb.add({
          operation: "Return total",
          javaLines: [13],
          pythonLines: [13],
          variables: { result },
          dataStructures: { chars, stack: [...st], stackTitle: "Context Stack" },
          explanation: `Final value: ${res} + (${sign}) × ${num} = ${result}.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
