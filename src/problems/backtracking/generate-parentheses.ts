import type { ProblemDefinition, RecursionNode, StackFrame } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const GEN_PAREN_JAVA = `class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        backtrack(res, new StringBuilder(), 0, 0, n);
        return res;
    }

    private void backtrack(List<String> res, StringBuilder cur, int open, int close, int n) {
        if (cur.length() == 2 * n) {
            res.add(cur.toString());
            return;
        }
        if (open < n) {
            cur.append('(');
            backtrack(res, cur, open + 1, close, n);
            cur.deleteCharAt(cur.length() - 1);
        }
        if (close < open) {
            cur.append(')');
            backtrack(res, cur, open, close + 1, n);
            cur.deleteCharAt(cur.length() - 1);
        }
    }
}`;

const GEN_PAREN_PYTHON = `class Solution:
    def generateParenthesis(self, n: int) -> list[str]:
        res: list[str] = []

        def backtrack(cur: str, open_cnt: int, close_cnt: int) -> None:
            if len(cur) == 2 * n:
                res.append(cur)
                return
            if open_cnt < n:
                backtrack(cur + "(", open_cnt + 1, close_cnt)
            if close_cnt < open_cnt:
                backtrack(cur + ")", open_cnt, close_cnt + 1)

        backtrack("", 0, 0)
        return res`;

export const generateParenthesesProblem: ProblemDefinition = {
  id: 22,
  slug: "generate-parentheses",
  title: "Generate Parentheses",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Open/Close Pruning Backtracking",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/generate-parentheses/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/generate-parentheses/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0022.Generate%20Parentheses" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/22/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/generate-parentheses" },
  ],
  explanation: {
    problem:
      "Given n pairs of parentheses, generate all combinations of well-formed (valid) parentheses.",
    intuition: [
      "Build the string one character at a time while tracking open and close counts.",
      "You can add '(' whenever open < n.",
      "You can add ')' only when close < open so the prefix never becomes invalid.",
    ],
    whyItWorks:
      "Pruning branches where close >= open ensures every reached leaf of length 2n is guaranteed to be balanced — no wasted validation needed.",
    commonMistake: [
      "Allowing close < n instead of close < open, which produces invalid strings like ')('.",
      "Forgetting to undo (pop) the last character when using a mutable StringBuilder.",
    ],
    edgeCases: [
      "n = 1 → ['()']",
      "n = 2 → ['(())', '()()']",
      "n = 3 → 5 valid combinations (Catalan number C_3 = 5)",
    ],
    followUps: [
      {
        question: "How many valid combinations exist for a given n?",
        answer: "The nth Catalan number: (1 / (n + 1)) * C(2n, n).",
      },
      {
        question: "Why is backtracking better than generating all 2^(2n) strings?",
        answer: "Invalid prefixes are pruned immediately, saving exponential work.",
      },
    ],
    hints: [
      "Track open and close counts in your recursive parameters.",
      "When are you allowed to append ')'?",
    ],
  },
  inputFields: [
    { key: "n", label: "n (number of pairs, 1–3)", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => {
    const n = Number(input.n);
    if (Number.isNaN(n) || n < 1 || n > 3) {
      return "Keep n between 1 and 3 so the recursion tree stays readable.";
    }
    return null;
  },
  examples: [
    { name: "n = 2", inputLabel: "n = 2", input: { n: 2 }, expectedOutput: ["(())", "()()"] },
    { name: "n = 1", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: ["()"] },
    { name: "n = 3", inputLabel: "n = 3", input: { n: 3 }, expectedOutput: ["((()))", "(()())", "(())()", "()(())", "()()()"] },
  ],
  approaches: [
    {
      id: "backtracking",
      name: "Backtracking",
      isOptimal: true,
      timeComplexity: "O(4ⁿ / √n)",
      spaceComplexity: "O(n)",
      intuition: [
        "Choose '(' if open < n.",
        "Choose ')' if close < open.",
        "Record the string when length reaches 2n and backtrack.",
      ],
      steps: [
        "Start backtrack('', open=0, close=0).",
        "If len == 2n, add current string to results and return.",
        "If open < n, append '(', recurse with open+1, then undo.",
        "If close < open, append ')', recurse with close+1, then undo.",
      ],
      javaCode: GEN_PAREN_JAVA,
      pythonCode: GEN_PAREN_PYTHON,
      dryRunColumns: ["cur", "open", "close", "event"],
      simulate: (input) => {
        const n = Number(input.n ?? 2);
        const sb = new StepBuilder();
        const results: string[] = [];
        const callStack: StackFrame[] = [];
        const tree: RecursionNode[] = [];

        const bt = (cur: string, open: number, close: number, parentId: string | null, depth: number) => {
          const id = `n-${tree.length}`;
          const label = `("${cur}", ${open}, ${close})`;
          const node: RecursionNode = { id, parentId, label, status: "active", depth };
          tree.push(node);
          callStack.push({ id, label, args: { open, close }, status: "active" });

          if (cur.length === 2 * n) {
            node.status = "valid";
            results.push(cur);
            sb.add({
              operation: "Valid Combination Found",
              javaLines: [9, 10, 11],
              pythonLines: [6, 7, 8],
              variables: { cur: `"${cur}"`, open, close, found: results.length },
              dataStructures: { results: [...results] },
              callStack: [...callStack],
              recursionTree: [...tree],
              condition: `len == ${2 * n}`,
              conditionResult: true,
              explanation: `Valid string "${cur}" added to results.`,
              isOutputStep: true,
              dryRun: { cur: cur || '""', open, close, event: "VALID ✓" },
            });
            callStack.pop();
            return;
          }

          sb.add({
            operation: "Explore State",
            javaLines: [8],
            pythonLines: [5],
            variables: { cur: `"${cur}"`, open, close, n },
            dataStructures: { results: [...results] },
            callStack: [...callStack],
            recursionTree: [...tree],
            explanation: `Exploring "${cur}" (open=${open}, close=${close}).`,
            isIterationBoundary: true,
            dryRun: { cur: cur || '""', open, close, event: "explore" },
          });

          if (open < n) {
            bt(cur + "(", open + 1, close, id, depth + 1);
          }
          if (close < open) {
            bt(cur + ")", open, close + 1, id, depth + 1);
          }

          node.status = "returned";
          callStack.pop();
        };

        bt("", 0, 0, null, 0);

        sb.add({
          operation: "Return All Results",
          javaLines: [5],
          pythonLines: [15],
          variables: { n, count: results.length },
          dataStructures: { results: [...results] },
          callStack: [],
          recursionTree: [...tree],
          explanation: `Finished! Generated ${results.length} valid combinations.`,
          output: [...results],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
