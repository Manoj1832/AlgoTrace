import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String simplifyPath(String path) {
        Deque<String> stack = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                if (!stack.isEmpty()) stack.pollLast();
            } else {
                stack.offerLast(part);
            }
        }
        return "/" + String.join("/", stack);
    }
}`;

const PYTHON = `class Solution:
    def simplifyPath(self, path: str) -> str:
        stack: list[str] = []
        for part in path.split("/"):
            if not part or part == ".":
                continue
            if part == "..":
                if stack:
                    stack.pop()
            else:
                stack.append(part)
        return "/" + "/".join(stack)`;

export const simplifyPathProblem: ProblemDefinition = {
  id: 71,
  slug: "simplify-path",
  title: "Simplify Path",
  difficulty: "Medium",
  category: "stack",
  pattern: "Token Stack",
  visualizer: "stack",
  leetcodeUrl: "https://leetcode.com/problems/simplify-path/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/simplify-path/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0071.Simplify%20Path" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/71/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/simplify-path" },
  ],
  explanation: {
    problem: "Convert an absolute Unix file path into its simplified canonical path.",
    intuition: [
      "Split the path by '/'.",
      "Ignore empty segments and '.'. Pop from the stack on '..' (if non-empty).",
      "Push any real directory name, then join with '/'.",
    ],
    whyItWorks: "A stack naturally tracks the current directory nesting as you step in and out.",
    commonMistake: ["Treating '...' as a parent directory — '...' is a valid directory name."],
    edgeCases: ["'/../' → '/'", "'/home//foo/' → '/home/foo'"],
    followUps: [{ question: "How do you preserve relative paths?", answer: "Track leading '..' tokens when the stack is empty." }],
    hints: ["Split on '/' and handle '', '.', and '..'."],
  },
  inputFields: [{ key: "path", label: "path", type: "string", placeholder: "/a/./b/../../c/" }],
  validateInput: (input) => (typeof input.path === "string" ? null : "Enter a valid Unix path string."),
  examples: [
    { name: "Parent Pop", inputLabel: '"/a/./b/../../c/"', input: { path: "/a/./b/../../c/" }, expectedOutput: "/c" },
    { name: "Above Root", inputLabel: '"/../"', input: { path: "/../" }, expectedOutput: "/" },
    { name: "Multi Slash", inputLabel: '"/home//foo/"', input: { path: "/home//foo/" }, expectedOutput: "/home/foo" },
  ],
  approaches: [
    {
      id: "stack",
      name: "Directory Stack",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Push folder names, pop on '..', skip '' and '.'."],
      steps: ["Split path on '/'.", "Process each token with the stack.", "Return '/' + joined stack."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["token", "action", "stack"],
      simulate: (input) => {
        const path = typeof input.path === "string" ? input.path : "/a/./b/../../c/";
        const parts = path.split("/");
        const stack: string[] = [];
        const sb = new StepBuilder();

        sb.add({
          operation: "Split path",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { tokens: parts.length },
          dataStructures: { chars: parts.map((x) => x || "/"), stack: [], stackTitle: "dir stack", ans: "" },
          explanation: `Split "${path}" into ${parts.length} token(s).`,
          dryRun: { token: "-", action: "init", stack: "/" },
        });

        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          if (!part || part === ".") {
            sb.add({
              operation: `Skip "${part || ""}"`,
              javaLines: [5],
              pythonLines: [5, 6],
              variables: { i, token: part || '""' },
              pointers: { i },
              dataStructures: { chars: parts.map((x) => x || "/"), stack: [...stack], stackTitle: "dir stack", ans: "/" + stack.join("/") },
              highlights: [{ target: "array", key: i, color: "yellow", label: "skip" }],
              explanation: `Ignore "${part || "(empty)"}" token.`,
              dryRun: { token: part || '""', action: "skip", stack: "/" + stack.join("/") },
            });
          } else if (part === "..") {
            const popped = stack.pop();
            sb.add({
              operation: popped ? `Pop "${popped}"` : "Already at root",
              javaLines: [6, 7],
              pythonLines: [7, 8, 9],
              variables: { i, token: ".." },
              pointers: { i },
              dataStructures: { chars: parts.map((x) => x || "/"), stack: [...stack], stackTitle: "dir stack", ans: "/" + stack.join("/") },
              highlights: [{ target: "array", key: i, color: "red", label: "pop" }],
              explanation: popped ? `Go up to parent: pop "${popped}".` : "Stack empty — stay at root '/'.",
              isIterationBoundary: true,
              dryRun: { token: "..", action: popped ? `pop ${popped}` : "noop", stack: "/" + stack.join("/") },
            });
          } else {
            stack.push(part);
            sb.add({
              operation: `Push "${part}"`,
              javaLines: [9],
              pythonLines: [11],
              variables: { i, token: part },
              pointers: { i },
              dataStructures: { chars: parts.map((x) => x || "/"), stack: [...stack], stackTitle: "dir stack", ans: "/" + stack.join("/") },
              highlights: [{ target: "array", key: i, color: "green", label: "push" }],
              explanation: `Enter directory "${part}" — push onto stack.`,
              isIterationBoundary: true,
              dryRun: { token: part, action: "push", stack: "/" + stack.join("/") },
            });
          }
        }

        const result = "/" + stack.join("/");
        sb.add({
          operation: "Return canonical path",
          javaLines: [12],
          pythonLines: [12],
          variables: { result },
          dataStructures: { chars: parts.map((x) => x || "/"), stack: [...stack], stackTitle: "dir stack", ans: result },
          explanation: `Canonical path: "${result}".`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
