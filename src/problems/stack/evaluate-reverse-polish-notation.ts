import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            if ("+-*/".contains(t)) {
                int b = st.pop(), a = st.pop();
                switch (t) {
                    case "+" -> st.push(a + b);
                    case "-" -> st.push(a - b);
                    case "*" -> st.push(a * b);
                    case "/" -> st.push(a / b);
                }
            } else {
                st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }
}`;

const PYTHON = `class Solution:
    def evalRPN(self, tokens: list[str]) -> int:
        st: list[int] = []
        for t in tokens:
            if t in "+-*/":
                b, a = st.pop(), st.pop()
                if t == "+": st.append(a + b)
                elif t == "-": st.append(a - b)
                elif t == "*": st.append(a * b)
                else: st.append(int(a / b))
            else:
                st.append(int(t))
        return st.pop()`;

export const evalRpnProblem: ProblemDefinition = {
  id: 150,
  slug: "evaluate-reverse-polish-notation",
  title: "Evaluate Reverse Polish Notation",
  difficulty: "Medium",
  category: "stack",
  pattern: "Operand Evaluation Stack",
  visualizer: "stack",
  leetcodeUrl: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0150.Evaluate%20Reverse%20Polish%20Notation" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/150/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/evaluate-reverse-polish-notation" },
  ],
  explanation: {
    problem: "Evaluate an arithmetic expression in Reverse Polish Notation (postfix) with integer division truncating toward zero.",
    intuition: [
      "Push numbers onto the stack.",
      "On an operator, pop RIGHT operand b first, then LEFT operand a.",
      "Compute a op b (truncating division toward zero) and push the result back.",
    ],
    whyItWorks: "In postfix notation every operator immediately follows its two operands, so the stack always holds the right pair on top.",
    commonMistake: ["Popping a then b reverses subtraction/division order. In Python use int(a / b) instead of a // b for negatives."],
    edgeCases: ["Negative division: int(-7 / 2) == -3 (not -4)"],
    followUps: [{ question: "Why does RPN need no parentheses?", answer: "Operator position unambiguously encodes evaluation order." }],
    hints: ["Pop b first, then a, and compute a op b."],
  },
  inputFields: [{ key: "tokens", label: "tokens (JSON array)", type: "string", placeholder: '["2","1","+","3","*"]' }],
  validateInput: (input) => (Array.isArray(input.tokens) && input.tokens.length > 0 ? null : "Provide a non-empty token array."),
  examples: [
    { name: "Standard", inputLabel: '["2","1","+","3","*"]', input: { tokens: ["2", "1", "+", "3", "*"] }, expectedOutput: 9 },
    { name: "Division", inputLabel: '["4","13","5","/","+"]', input: { tokens: ["4", "13", "5", "/", "+"] }, expectedOutput: 6 },
    { name: "Neg Trunc", inputLabel: '["10","-3","/"]', input: { tokens: ["10", "-3", "/"] }, expectedOutput: -3 },
  ],
  approaches: [
    {
      id: "stack",
      name: "Evaluation Stack",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Push numbers, pop (b, a) on operators, push result."],
      steps: ["Iterate tokens.", "If number, push.", "If operator, pop b then a, push a op b.", "Return final stack value."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["token", "expr", "stack"],
      simulate: (input) => {
        const tokens = (Array.isArray(input.tokens) ? input.tokens : ["2", "1", "+", "3", "*"]).map(String);
        const st: number[] = [];
        const sb = new StepBuilder();

        for (let i = 0; i < tokens.length; i++) {
          const t = tokens[i];
          if ("+-*/".includes(t) && t.length === 1) {
            const b = st.pop()!;
            const a = st.pop()!;
            const r = t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b);
            st.push(r);
            sb.add({
              operation: `${a} ${t} ${b} = ${r}`,
              javaLines: [6, 7],
              pythonLines: [6, 7, 8, 9, 10],
              variables: { i, op: t, a, b, res: r },
              pointers: { i },
              dataStructures: { chars: tokens, stack: [...st], stackTitle: "Operand Stack" },
              highlights: [{ target: "array", key: i, color: "orange", label: t }],
              explanation: `Pop b=${b}, a=${a}. Compute ${a} ${t} ${b} = ${r} and push.`,
              isIterationBoundary: true,
              dryRun: { token: t, expr: `${a}${t}${b}=${r}`, stack: JSON.stringify(st) },
            });
          } else {
            const v = Number(t);
            st.push(v);
            sb.add({
              operation: `Push ${v}`,
              javaLines: [14],
              pythonLines: [12],
              variables: { i, val: v },
              pointers: { i },
              dataStructures: { chars: tokens, stack: [...st], stackTitle: "Operand Stack" },
              highlights: [{ target: "array", key: i, color: "blue", label: String(v) }],
              explanation: `Push number ${v} onto stack.`,
              isIterationBoundary: true,
              dryRun: { token: t, expr: `push ${v}`, stack: JSON.stringify(st) },
            });
          }
        }

        const result = st[0];
        sb.add({
          operation: "Return result",
          javaLines: [17],
          pythonLines: [13],
          variables: { result },
          dataStructures: { chars: tokens, stack: [...st], stackTitle: "Operand Stack" },
          explanation: `Final evaluated result: ${result}.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
