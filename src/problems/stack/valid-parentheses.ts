import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const VALID_PAREN_JAVA = `class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) return false;
                char top = stack.pop();
                if ((c == ')' && top != '(') ||
                    (c == ']' && top != '[') ||
                    (c == '}' && top != '{')) {
                    return false;
                }
            }
        }
        return stack.isEmpty();
    }
}`;

const VALID_PAREN_PYTHON = `class Solution:
    def isValid(self, s: str) -> bool:
        stack: list[str] = []
        pairs = {")": "(", "]": "[", "}": "{"}
        for c in s:
            if c in "([{":
                stack.append(c)
            else:
                if not stack or stack.pop() != pairs[c]:
                    return False
        return len(stack) == 0`;

export const validParenthesesProblem: ProblemDefinition = {
  id: 20,
  slug: "valid-parentheses",
  title: "Valid Parentheses",
  difficulty: "Easy",
  category: "stack",
  pattern: "Bracket Matching Stack",
  visualizer: "stack",
  leetcodeUrl: "https://leetcode.com/problems/valid-parentheses/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/valid-parentheses/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0020.Valid%20Parentheses" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/20/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/validate-parentheses" },
  ],
  explanation: {
    problem:
      "Given a string s containing only '(', ')', '{', '}', '[' and ']', determine if the input string is valid. Every opening bracket must be closed by the same type in the correct order.",
    intuition: [
      "The most recent unclosed opening bracket must match the next closing bracket (LIFO).",
      "Push every opening bracket onto a stack.",
      "On a closing bracket, pop and verify it matches the expected pair.",
    ],
    whyItWorks:
      "A stack guarantees nested structures unwind in exact reverse order of opening, and an empty stack at the end confirms no bracket was left unclosed.",
    commonMistake: [
      "Forgetting to check stack.isEmpty() before popping on a leading closing bracket like ')'.",
      "Returning true at the end without checking that stack is empty (fails on '((').",
    ],
    edgeCases: [
      "Leading closing bracket: ']'",
      "Unclosed openings remaining: '(()'",
      "Mismatched nested order: '([)]'",
    ],
    followUps: [
      {
        question: "What if there is only one type of bracket, '(' and ')'?",
        answer: "Replace the stack with an integer balance counter for O(1) space.",
      },
      {
        question: "How would you find the minimum number of removals to make it valid?",
        answer: "Track indices of unmatched '(' on a stack and mark invalid ')' (LeetCode 1249).",
      },
    ],
    hints: [
      "Which data structure always gives you the most recently seen opening bracket?",
      "If you see a closing bracket while the stack is empty, it's immediately invalid.",
    ],
  },
  inputFields: [
    {
      key: "s",
      label: "s (brackets string)",
      type: "string",
      placeholder: "({[]})",
    },
  ],
  validateInput: (input) => {
    const s = String(input.s ?? "");
    if (!/^[()[\]{}]*$/.test(s)) {
      return "Use only bracket characters: ( ) [ ] { }";
    }
    if (s.length > 20) return "Keep string length <= 20.";
    return null;
  },
  examples: [
    { name: "Nested Valid", inputLabel: 's = "({[]})"', input: { s: "({[]})" }, expectedOutput: true },
    { name: "Wrong Order", inputLabel: 's = "([)]"', input: { s: "([)]" }, expectedOutput: false },
    { name: "Unclosed Open", inputLabel: 's = "(("', input: { s: "((" }, expectedOutput: false },
    { name: "Leading Close", inputLabel: 's = "]"', input: { s: "]" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "stack",
      name: "Stack",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: [
        "Push opening brackets onto a stack.",
        "Match each closing bracket against the top of the stack.",
        "Valid iff all matches succeed and the stack ends empty.",
      ],
      steps: [
        "Create an empty stack.",
        "Scan each character c in s.",
        "If c is an opening bracket, push it.",
        "Else if stack is empty or popped top doesn't match c, return false.",
        "After the loop, return stack.isEmpty().",
      ],
      javaCode: VALID_PAREN_JAVA,
      pythonCode: VALID_PAREN_PYTHON,
      dryRunColumns: ["i", "char", "action", "stack"],
      simulate: (input) => {
        const s = String(input.s ?? "");
        const chars = s.split("");
        const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
        const stack: string[] = [];
        const sb = new StepBuilder();

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3, 4],
          variables: { s, len: s.length },
          dataStructures: { chars, stack, stackTitle: "Deque / Stack" },
          explanation: "Initialize an empty stack.",
          dryRun: { i: "-", char: "-", action: "init", stack: "[]" },
        });

        for (let i = 0; i < chars.length; i++) {
          const c = chars[i];
          if (c === "(" || c === "[" || c === "{") {
            stack.push(c);
            sb.add({
              operation: "Push Opening Bracket",
              javaLines: [6, 7],
              pythonLines: [6, 7],
              variables: { i, c, stackSize: stack.length },
              pointers: { i },
              dataStructures: { chars, stack, stackTitle: "Deque / Stack" },
              highlights: [
                { target: "array", key: i, color: "blue", label: "push" },
                { target: "stack", key: stack.length - 1, color: "blue" },
              ],
              explanation: `'${c}' is an opening bracket. Push it onto the stack.`,
              isIterationBoundary: true,
              dryRun: { i, char: c, action: "push", stack: JSON.stringify(stack) },
            });
          } else {
            if (stack.length === 0) {
              sb.add({
                operation: "Empty Stack Mismatch",
                javaLines: [9],
                pythonLines: [9, 10],
                variables: { i, c, stackSize: 0 },
                pointers: { i },
                dataStructures: { chars, stack, stackTitle: "Deque / Stack" },
                highlights: [{ target: "array", key: i, color: "red", label: "fail" }],
                condition: "stack.isEmpty()",
                conditionResult: true,
                explanation: `No opening bracket left for '${c}'. Return false.`,
                output: false,
                isOutputStep: true,
                dryRun: { i, char: c, action: "return false", stack: "[]" },
              });
              return sb.build();
            }

            const top = stack.pop()!;
            const ok = top === pairs[c];
            sb.add({
              operation: ok ? "Pop & Match" : "Pop & Mismatch",
              javaLines: ok ? [10] : [11, 12, 13, 14],
              pythonLines: ok ? [9] : [9, 10],
              variables: { i, c, popped: top, expected: pairs[c] },
              pointers: { i },
              dataStructures: { chars, stack, stackTitle: "Deque / Stack" },
              highlights: [
                { target: "array", key: i, color: ok ? "green" : "red", label: ok ? "ok" : "fail" },
              ],
              condition: `${top} == ${pairs[c]}`,
              conditionResult: ok,
              explanation: ok
                ? `Popped '${top}' matches '${c}'.`
                : `Popped '${top}' does not match '${c}'. Return false.`,
              output: ok ? undefined : false,
              isIterationBoundary: true,
              isOutputStep: !ok,
              dryRun: {
                i,
                char: c,
                action: ok ? `pop '${top}' ✓` : `pop '${top}' ✗`,
                stack: JSON.stringify(stack),
              },
            });
            if (!ok) return sb.build();
          }
        }

        const valid = stack.length === 0;
        sb.add({
          operation: "Return Final Result",
          javaLines: [18],
          pythonLines: [11],
          variables: { stackSize: stack.length, result: valid },
          dataStructures: { chars, stack, stackTitle: "Deque / Stack" },
          condition: "stack.isEmpty()",
          conditionResult: valid,
          explanation: valid
            ? "Stack is empty — every bracket matched properly."
            : `Stack still has ${stack.length} unclosed bracket(s). Return false.`,
          output: valid,
          isOutputStep: true,
          dryRun: {
            i: "end",
            char: "-",
            action: `return ${valid}`,
            stack: JSON.stringify(stack),
          },
        });
        return sb.build();
      },
    },
  ],
};
