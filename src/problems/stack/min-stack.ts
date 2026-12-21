import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class MinStack {
    private Deque<int[]> st = new ArrayDeque<>();
    public void push(int val) {
        int curMin = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
        st.push(new int[] { val, curMin });
    }
    public void pop() { st.pop(); }
    public int top() { return st.peek()[0]; }
    public int getMin() { return st.peek()[1]; }
}`;

const PYTHON = `class MinStack:
    def __init__(self):
        self.st: list[tuple[int, int]] = []
    def push(self, val: int) -> None:
        cur_min = val if not self.st else min(val, self.st[-1][1])
        self.st.append((val, cur_min))
    def pop(self) -> None:
        self.st.pop()
    def top(self) -> int:
        return self.st[-1][0]
    def getMin(self) -> int:
        return self.st[-1][1]`;

export const minStackProblem: ProblemDefinition = {
  id: 155,
  slug: "min-stack",
  title: "Min Stack",
  difficulty: "Medium",
  category: "stack",
  pattern: "Value + Running Min Stack",
  visualizer: "stack",
  leetcodeUrl: "https://leetcode.com/problems/min-stack/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/min-stack/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0155.Min%20Stack" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/155/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-stack" },
  ],
  explanation: {
    problem: "Design a stack that supports push, pop, top, and retrieving the minimum element in constant O(1) time.",
    intuition: [
      "Store a pair (value, minSoFar) at every stack frame.",
      "On push(x), minSoFar = min(x, top.minSoFar).",
      "On pop(), the previous minimum is automatically restored in O(1).",
    ],
    whyItWorks: "Each frame snapshots the minimum of the entire stack beneath it, so pops never lose historical minima.",
    commonMistake: ["Keeping only a single min variable breaks as soon as the minimum element is popped."],
    edgeCases: ["Duplicate minimums survive popping one copy"],
    followUps: [{ question: "How to save space on duplicate values?", answer: "Keep a separate minStack and push only when val <= minStack.peek()." }],
    hints: ["Pair each value with the running minimum at the time it was pushed."],
  },
  inputFields: [{ key: "ops", label: "operations (JSON)", type: "string", placeholder: '["push:-2","push:0","push:-3","getMin","pop","top","getMin"]' }],
  validateInput: (input) => (Array.isArray(input.ops) && input.ops.length > 0 ? null : "Provide a list of stack operations."),
  examples: [
    { name: "Standard", inputLabel: "push -2,0,-3; min; pop; top; min", input: { ops: ["push:-2", "push:0", "push:-3", "getMin", "pop", "top", "getMin"] }, expectedOutput: -2 },
    { name: "Dup Min", inputLabel: "push 1,1; pop; getMin", input: { ops: ["push:1", "push:1", "pop", "getMin"] }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "paired-min-stack",
      name: "Paired (val, min) Stack",
      isOptimal: true,
      timeComplexity: "O(1) per op",
      spaceComplexity: "O(n)",
      intuition: ["Store running minimum alongside each element."],
      steps: ["push(v): push (v, min(v, curMin)).", "pop(): pop top pair.", "top()/getMin(): read pair[0] / pair[1]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "top", "min"],
      simulate: (input) => {
        const ops = (Array.isArray(input.ops) ? input.ops : ["push:-2", "push:0", "push:-3", "getMin", "pop", "top", "getMin"]).map(String);
        const st: [number, number][] = [];
        const sb = new StepBuilder();
        let lastOut: number | undefined;

        for (let i = 0; i < ops.length; i++) {
          const op = ops[i];
          if (op.startsWith("push:")) {
            const v = Number(op.slice(5));
            const curMin = st.length === 0 ? v : Math.min(v, st[st.length - 1][1]);
            st.push([v, curMin]);
            sb.add({
              operation: `push(${v})`,
              javaLines: [3, 4, 5],
              pythonLines: [4, 5, 6],
              variables: { val: v, min: curMin, size: st.length },
              dataStructures: { chars: ops, stack: st.map(([x, m]) => `${x} (min:${m})`), stackTitle: "MinStack (val, min)" },
              pointers: { i },
              explanation: `Push (${v}, min=${curMin}) onto stack.`,
              isIterationBoundary: true,
              dryRun: { op, top: v, min: curMin },
            });
          } else if (op === "pop") {
            const popped = st.pop();
            const curMin = st.length > 0 ? st[st.length - 1][1] : "-";
            sb.add({
              operation: "pop()",
              javaLines: [7],
              pythonLines: [8],
              variables: { popped: popped?.[0] ?? "-", min: curMin, size: st.length },
              dataStructures: { chars: ops, stack: st.map(([x, m]) => `${x} (min:${m})`), stackTitle: "MinStack (val, min)" },
              pointers: { i },
              explanation: `Pop ${popped?.[0]} — restored minimum is ${curMin}.`,
              isIterationBoundary: true,
              dryRun: { op, top: st.length > 0 ? st[st.length - 1][0] : "-", min: curMin },
            });
          } else if (op === "top") {
            lastOut = st[st.length - 1][0];
            sb.add({
              operation: `top() → ${lastOut}`,
              javaLines: [8],
              pythonLines: [10],
              variables: { top: lastOut, min: st[st.length - 1][1] },
              dataStructures: { chars: ops, stack: st.map(([x, m]) => `${x} (min:${m})`), stackTitle: "MinStack (val, min)" },
              pointers: { i },
              explanation: `Top element is ${lastOut}.`,
              dryRun: { op, top: lastOut, min: st[st.length - 1][1] },
            });
          } else if (op === "getMin") {
            lastOut = st[st.length - 1][1];
            sb.add({
              operation: `getMin() → ${lastOut}`,
              javaLines: [9],
              pythonLines: [12],
              variables: { min: lastOut, top: st[st.length - 1][0] },
              dataStructures: { chars: ops, stack: st.map(([x, m]) => `${x} (min:${m})`), stackTitle: "MinStack (val, min)" },
              pointers: { i },
              explanation: `Current minimum is ${lastOut} in O(1).`,
              dryRun: { op, top: st[st.length - 1][0], min: lastOut },
            });
          }
        }

        const result = lastOut ?? (st.length > 0 ? st[st.length - 1][1] : 0);
        sb.add({
          operation: "Return last result",
          javaLines: [9],
          pythonLines: [12],
          variables: { result },
          dataStructures: { chars: ops, stack: st.map(([x, m]) => `${x} (min:${m})`), stackTitle: "MinStack (val, min)" },
          explanation: `Final operation returned ${result}.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
