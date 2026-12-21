import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder, arrOfNum, arrOfStr, makeNCProblem, numVal, strVal } from "./helpers";

export const NC_STACK_BS: ProblemDefinition[] = [
  makeNCProblem({
    id: 682, slug: "baseball-game", title: "Baseball Game", difficulty: "Easy", category: "stack",
    pattern: "Score Stack", visualizer: "stack", approachId: "score-stack", approachName: "Stack Simulation",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    problem: "Process baseball score operations (+, D, C, integer) and return the sum of remaining scores.",
    intuition: ["Push integer scores onto a stack.", "On 'C' pop, on 'D' push 2×top, on '+' push sum of top two.", "Return the sum of the stack."],
    whyItWorks: "Every operation only touches the top one or two valid scores.",
    commonMistake: ["Popping instead of peeking on 'D' or '+' loses prior scores."],
    edgeCases: ["Negative scores like '-2'"],
    followUp: ["Can you solve in O(1) space?", "No, because arbitrary 'C' cancellations can remove any tail of scores."],
    hint: "Maintain a stack of active round scores.",
    javaCode: `class Solution {
    public int calPoints(String[] ops) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String op : ops) {
            if (op.equals("+")) {
                int a = st.pop(), b = st.peek();
                st.push(a); st.push(a + b);
            } else if (op.equals("D")) st.push(st.peek() * 2);
            else if (op.equals("C")) st.pop();
            else st.push(Integer.parseInt(op));
        }
        int sum = 0;
        for (int x : st) sum += x;
        return sum;
    }
}`,
    pythonCode: `class Solution:
    def calPoints(self, ops: list[str]) -> int:
        st: list[int] = []
        for op in ops:
            if op == "+": st.append(st[-1] + st[-2])
            elif op == "D": st.append(st[-1] * 2)
            elif op == "C": st.pop()
            else: st.append(int(op))
        return sum(st)`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["5","2","C","D","+"]' }],
    examples: [{ name: "Example 1", inputLabel: '["5","2","C","D","+"]', input: { ops: ["5", "2", "C", "D", "+"] }, expectedOutput: 30 }],
    dryRunColumns: ["op", "stack", "sum"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["5", "2", "C", "D", "+"]);
      const st: number[] = [];
      const sb = new StepBuilder();
      for (const op of ops) {
        if (op === "+") st.push(st[st.length - 1] + st[st.length - 2]);
        else if (op === "D") st.push(st[st.length - 1] * 2);
        else if (op === "C") st.pop();
        else st.push(Number(op));
        const sum = st.reduce((a, b) => a + b, 0);
        sb.add({
          operation: `op "${op}"`, javaLines: [5, 10], pythonLines: [5, 8],
          variables: { op, sum }, dataStructures: { array: ops, arrayLabel: "ops", stack: [...st], stackTitle: "scores" },
          explanation: `Applied "${op}" → stack [${st.join(", ")}], sum=${sum}.`, isIterationBoundary: true,
          dryRun: { op, stack: JSON.stringify(st), sum },
        });
      }
      const sum = st.reduce((a, b) => a + b, 0);
      sb.add({ operation: `Return ${sum}`, javaLines: [14], pythonLines: [9], variables: { result: sum }, dataStructures: { stack: [...st], stackTitle: "scores" }, explanation: `Final score sum is ${sum}.`, output: sum, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 225, slug: "implement-stack-using-queues", title: "Implement Stack using Queues", difficulty: "Easy", category: "stack",
    pattern: "Rotated Queue", visualizer: "queue", approachId: "one-queue-stack", approachName: "Single Queue Rotation",
    timeComplexity: "O(n) push, O(1) pop", spaceComplexity: "O(n)",
    problem: "Implement LIFO push, pop, top, and empty using only FIFO queue operations.",
    intuition: ["Push x to the queue back.", "Rotate all previous size-1 elements from front to back.", "Now x sits at the queue front for O(1) pop/top."],
    whyItWorks: "Rotating older elements behind the newest element keeps queue order identical to stack top-to-bottom order.",
    commonMistake: ["Rotating `size` times instead of `size - 1` puts the newest element back at the rear."],
    edgeCases: ["Popping after multiple interleaved pushes"],
    followUp: ["Can you make push O(1)?", "Yes, by rotating on pop in O(n)."],
    hint: "After pushing x, rotate the previous items behind it.",
    javaCode: `class MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();
    public void push(int x) {
        q.offer(x);
        for (int i = 0; i < q.size() - 1; i++) q.offer(q.poll());
    }
    public int pop() { return q.poll(); }
    public int top() { return q.peek(); }
    public boolean empty() { return q.isEmpty(); }
}`,
    pythonCode: `class MyStack:
    def __init__(self) -> None:
        self.q: deque[int] = deque()
    def push(self, x: int) -> None:
        self.q.append(x)
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())
    def pop(self) -> int: return self.q.popleft()
    def top(self) -> int: return self.q[0]
    def empty(self) -> bool: return not self.q`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["push 1","push 2","top","pop","top"]' }],
    examples: [{ name: "Example 1", inputLabel: "push 1, push 2, top, pop, top", input: { ops: ["push 1", "push 2", "top", "pop", "top"] }, expectedOutput: [2, 2, 1] }],
    dryRunColumns: ["op", "queue", "out"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["push 1", "push 2", "top", "pop", "top"]);
      const q: number[] = [];
      const res: number[] = [];
      const sb = new StepBuilder();
      for (const op of ops) {
        const [cmd, raw] = op.split(/\s+/);
        if (cmd === "push") {
          q.push(Number(raw));
          for (let i = 0; i < q.length - 1; i++) q.push(q.shift()!);
        } else if (cmd === "pop") res.push(q.shift()!);
        else res.push(q[0]);
        sb.add({
          operation: op, javaLines: cmd === "push" ? [4, 5] : [7], pythonLines: cmd === "push" ? [5, 6, 7] : [8],
          variables: { op }, dataStructures: { queue: [...q], queueTitle: "FIFO queue (front=top)", ans: [...res] },
          explanation: `After ${op}: queue [${q.join(", ")}].`, isIterationBoundary: true,
          dryRun: { op, queue: JSON.stringify(q), out: JSON.stringify(res) },
        });
      }
      sb.add({ operation: "Return outputs", javaLines: [8], pythonLines: [9], variables: { result: res }, dataStructures: { queue: [...q], ans: res }, explanation: `Results: ${JSON.stringify(res)}.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 232, slug: "implement-queue-using-stacks", title: "Implement Queue using Stacks", difficulty: "Easy", category: "stack",
    pattern: "Amortized Two Stacks", visualizer: "stack", approachId: "two-stack-queue", approachName: "In-Stack + Out-Stack",
    timeComplexity: "O(1) amortized", spaceComplexity: "O(n)",
    problem: "Implement FIFO queue operations (push, pop, peek) using two LIFO stacks.",
    intuition: ["Push new items onto inStack.", "When popping/peeking, if outStack is empty, transfer all items from inStack to outStack.", "Pop/peek from outStack."],
    whyItWorks: "Reversing LIFO order twice yields FIFO order; each item moves between stacks at most once.",
    commonMistake: ["Transferring inStack while outStack is non-empty scrambles queue order."],
    edgeCases: ["Interleaved pushes and pops preserve FIFO order"],
    followUp: ["Worst-case single pop?", "O(n) during refill, O(1) amortized across n operations."],
    hint: "Only refill outStack when it is completely empty.",
    javaCode: `class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
    public void push(int x) { in.push(x); }
    public int pop() { move(); return out.pop(); }
    public int peek() { move(); return out.peek(); }
    private void move() {
        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());
    }
}`,
    pythonCode: `class MyQueue:
    def __init__(self) -> None:
        self.inp: list[int] = []
        self.out: list[int] = []
    def push(self, x: int) -> None: self.inp.append(x)
    def pop(self) -> int: self._move(); return self.out.pop()
    def peek(self) -> int: self._move(); return self.out[-1]
    def _move(self) -> None:
        if not self.out:
            while self.inp: self.out.append(self.inp.pop())`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["push 1","push 2","peek","pop","push 3","pop"]' }],
    examples: [{ name: "Example 1", inputLabel: "push 1,2, peek, pop, push 3, pop", input: { ops: ["push 1", "push 2", "peek", "pop", "push 3", "pop"] }, expectedOutput: [1, 1, 2] }],
    dryRunColumns: ["op", "in", "out"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["push 1", "push 2", "peek", "pop", "push 3", "pop"]);
      const inp: number[] = [], out: number[] = [], res: number[] = [];
      const sb = new StepBuilder();
      const move = () => { if (!out.length) while (inp.length) out.push(inp.pop()!); };
      for (const op of ops) {
        const [cmd, raw] = op.split(/\s+/);
        if (cmd === "push") inp.push(Number(raw));
        else if (cmd === "pop") { move(); res.push(out.pop()!); }
        else { move(); res.push(out[out.length - 1]); }
        sb.add({
          operation: op, javaLines: cmd === "push" ? [3] : [4, 7], pythonLines: cmd === "push" ? [5] : [6, 10],
          variables: { op, inStack: [...inp], outStack: [...out] },
          dataStructures: { stack: [...out], stackTitle: "outStack (front on top)", queue: [...inp], queueTitle: "inStack", ans: [...res] },
          explanation: `in=[${inp.join(",")}] out=[${out.join(",")}].`, isIterationBoundary: true,
          dryRun: { op, in: JSON.stringify(inp), out: JSON.stringify(out) },
        });
      }
      sb.add({ operation: "Return outputs", javaLines: [5], pythonLines: [7], variables: { result: res }, dataStructures: { stack: [...out], ans: res }, explanation: `Queue outputs: ${JSON.stringify(res)}.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 735, slug: "asteroid-collision", title: "Asteroid Collision", difficulty: "Medium", category: "stack",
    pattern: "Directional Collision Stack", visualizer: "stack", approachId: "asteroid-stack", approachName: "Collision Stack",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    problem: "Positive asteroids move right, negative move left; larger explodes smaller, ties explode both.",
    intuition: ["Collision only happens when stack top > 0 and incoming a < 0.", "Pop smaller positive tops while incoming survives.", "If equal, pop top and destroy incoming; if surviving, push incoming."],
    whyItWorks: "Asteroids already moving left or matching direction can never collide with each other.",
    commonMistake: ["Checking `top < 0 && a > 0` mistakenly treats diverging asteroids as colliding."],
    edgeCases: ["Equal mass [8, -8] → []", "Left then right [-2, 1] never collide"],
    followUp: ["Why O(n)?", "Each asteroid is pushed once and popped at most once."],
    hint: "Only collide while top > 0 and incoming < 0.",
    javaCode: `class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        Deque<Integer> st = new ArrayDeque<>();
        for (int a : asteroids) {
            boolean alive = true;
            while (alive && a < 0 && !st.isEmpty() && st.peek() > 0) {
                if (st.peek() < -a) st.pop();
                else if (st.peek() == -a) { st.pop(); alive = false; }
                else alive = false;
            }
            if (alive) st.push(a);
        }
        int[] res = new int[st.size()];
        for (int i = res.length - 1; i >= 0; i--) res[i] = st.pop();
        return res;
    }
}`,
    pythonCode: `class Solution:
    def asteroidCollision(self, asteroids: list[int]) -> list[int]:
        st: list[int] = []
        for a in asteroids:
            while st and st[-1] > 0 and a < 0:
                if st[-1] < -a: st.pop(); continue
                if st[-1] == -a: st.pop()
                break
            else:
                st.append(a)
        return st`,
    inputFields: [{ key: "asteroids", label: "asteroids", type: "number-array", placeholder: "[5,10,-5]" }],
    examples: [
      { name: "Example 1", inputLabel: "[5,10,-5]", input: { asteroids: [5, 10, -5] }, expectedOutput: [5, 10] },
      { name: "Chain Reaction", inputLabel: "[10,2,-5]", input: { asteroids: [10, 2, -5] }, expectedOutput: [10] },
      { name: "Equal Destroy", inputLabel: "[8,-8]", input: { asteroids: [8, -8] }, expectedOutput: [] },
    ],
    dryRunColumns: ["i", "a", "stack"],
    simulate: (input) => {
      const arr = arrOfNum(input.asteroids, [5, 10, -5]);
      const st: number[] = [];
      const sb = new StepBuilder();
      for (let i = 0; i < arr.length; i++) {
        const a = arr[i];
        let alive = true;
        while (alive && a < 0 && st.length > 0 && st[st.length - 1] > 0) {
          const top = st[st.length - 1];
          if (top < -a) st.pop();
          else if (top === -a) { st.pop(); alive = false; }
          else alive = false;
        }
        if (alive) st.push(a);
        sb.add({
          operation: `Process ${a}`, javaLines: [6, 11], pythonLines: [5, 10],
          variables: { i, a, alive }, pointers: { i },
          dataStructures: { array: arr, arrayLabel: "asteroids", stack: [...st], stackTitle: "survivors" },
          highlights: [{ target: "array", key: i, color: alive ? "green" : "red", label: alive ? "live" : "boom" }],
          explanation: `After ${a}: survivors [${st.join(", ")}].`, isIterationBoundary: true,
          dryRun: { i, a, stack: JSON.stringify(st) },
        });
      }
      sb.add({ operation: "Return survivors", javaLines: [15], pythonLines: [11], variables: { result: st }, dataStructures: { stack: [...st], ans: [...st] }, explanation: `Surviving asteroids: [${st.join(", ")}].`, output: st, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 739, slug: "daily-temperatures", title: "Daily Temperatures", difficulty: "Medium", category: "stack",
    pattern: "Monotonic Decreasing Stack", visualizer: "stack", approachId: "mono-temp-stack", approachName: "Monotonic Stack of Indices",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    problem: "For each day, compute how many days to wait until a warmer temperature (0 if none).",
    intuition: ["Store indices of unresolved days in decreasing temperature order.", "When temps[i] > temps[top], pop top and set ans[top] = i - top.", "Push i onto the stack."],
    whyItWorks: "The first warmer day found for a popped index is guaranteed to be its nearest warmer day.",
    commonMistake: ["Using >= instead of > resolves equal temperatures as warmer."],
    edgeCases: ["Strictly decreasing array returns all zeroes"],
    followUp: ["Alternative O(1) space?", "Scan right-to-left jumping via previously computed ans[] offsets."],
    hint: "Store day indices on a decreasing monotonic stack.",
    javaCode: `class Solution {
    public int[] dailyTemperatures(int[] temps) {
        int[] ans = new int[temps.length];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < temps.length; i++) {
            while (!st.isEmpty() && temps[i] > temps[st.peek()]) {
                int j = st.pop();
                ans[j] = i - j;
            }
            st.push(i);
        }
        return ans;
    }
}`,
    pythonCode: `class Solution:
    def dailyTemperatures(self, temps: list[int]) -> list[int]:
        ans = [0] * len(temps)
        st: list[int] = []
        for i, t in enumerate(temps):
            while st and t > temps[st[-1]]:
                j = st.pop()
                ans[j] = i - j
            st.append(i)
        return ans`,
    inputFields: [{ key: "temps", label: "temperatures", type: "number-array", placeholder: "[73,74,75,71,69,72,76,73]" }],
    examples: [{ name: "Example 1", inputLabel: "[73,74,75,71,69,72,76,73]", input: { temps: [73, 74, 75, 71, 69, 72, 76, 73] }, expectedOutput: [1, 1, 4, 2, 1, 1, 0, 0] }],
    dryRunColumns: ["i", "t", "stack", "ans"],
    simulate: (input) => {
      const temps = arrOfNum(input.temps, [73, 74, 75, 71, 69, 72, 76, 73]);
      const ans = new Array(temps.length).fill(0);
      const st: number[] = [];
      const sb = new StepBuilder();
      for (let i = 0; i < temps.length; i++) {
        while (st.length && temps[i] > temps[st[st.length - 1]]) {
          const j = st.pop()!;
          ans[j] = i - j;
        }
        st.push(i);
        sb.add({
          operation: `Day ${i}: ${temps[i]}°`, javaLines: [6, 8, 10], pythonLines: [6, 8, 9],
          variables: { i, temp: temps[i] }, pointers: { i },
          dataStructures: { array: temps, arrayLabel: "temps", stack: st.map((x) => `${x}:${temps[x]}`), stackTitle: "waiting (day:temp)", ans: [...ans] },
          highlights: [{ target: "array", key: i, color: "blue", label: `${temps[i]}°` }],
          explanation: `Resolved all cooler days before day ${i}; pushed ${i}.`, isIterationBoundary: true,
          dryRun: { i, t: temps[i], stack: JSON.stringify(st), ans: JSON.stringify(ans) },
        });
      }
      sb.add({ operation: "Return waits", javaLines: [12], pythonLines: [10], variables: { result: ans }, dataStructures: { array: temps, ans }, explanation: `Wait days: [${ans.join(", ")}].`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 901, slug: "online-stock-span", title: "Online Stock Span", difficulty: "Medium", category: "stack",
    pattern: "Monotonic Pair Stack", visualizer: "stack", approachId: "stock-span-stack", approachName: "Compressed (Price, Span) Stack",
    timeComplexity: "O(1) amortized", spaceComplexity: "O(n)",
    problem: "Return the count of consecutive days ending today with stock price <= today's price.",
    intuition: ["Store (price, span) pairs on a decreasing stack.", "Pop all entries with price <= today and accumulate their spans.", "Push (price, totalSpan) and return totalSpan."],
    whyItWorks: "Absorbing popped spans avoids rescanning older days while preserving exact consecutive counts.",
    commonMistake: ["Using strict < instead of <= misses equal-price days."],
    edgeCases: ["Monotonically increasing prices absorb all prior spans"],
    followUp: ["Why amortized O(1)?", "Each day is pushed and popped at most once."],
    hint: "Accumulate spans of popped entries with price <= today.",
    javaCode: `class StockSpanner {
    private final Deque<int[]> st = new ArrayDeque<>();
    public int next(int price) {
        int span = 1;
        while (!st.isEmpty() && st.peek()[0] <= price) span += st.pop()[1];
        st.push(new int[]{price, span});
        return span;
    }
}`,
    pythonCode: `class StockSpanner:
    def __init__(self) -> None:
        self.st: list[tuple[int, int]] = []
    def next(self, price: int) -> int:
        span = 1
        while self.st and self.st[-1][0] <= price:
            span += self.st.pop()[1]
        self.st.append((price, span))
        return span`,
    inputFields: [{ key: "prices", label: "prices", type: "number-array", placeholder: "[100,80,60,70,60,75,85]" }],
    examples: [{ name: "Example 1", inputLabel: "[100,80,60,70,60,75,85]", input: { prices: [100, 80, 60, 70, 60, 75, 85] }, expectedOutput: [1, 1, 1, 2, 1, 4, 6] }],
    dryRunColumns: ["i", "price", "span", "stack"],
    simulate: (input) => {
      const prices = arrOfNum(input.prices, [100, 80, 60, 70, 60, 75, 85]);
      const st: [number, number][] = [];
      const res: number[] = [];
      const sb = new StepBuilder();
      for (let i = 0; i < prices.length; i++) {
        let span = 1;
        while (st.length && st[st.length - 1][0] <= prices[i]) span += st.pop()![1];
        st.push([prices[i], span]);
        res.push(span);
        sb.add({
          operation: `price=${prices[i]} → span=${span}`, javaLines: [5, 6, 7], pythonLines: [6, 7, 8, 9],
          variables: { i, price: prices[i], span }, pointers: { i },
          dataStructures: { array: prices, arrayLabel: "prices", stack: st.map(([p, s]) => `${p}×${s}`), stackTitle: "(price×span)", ans: [...res] },
          explanation: `Compressed span for ${prices[i]} is ${span}.`, isIterationBoundary: true,
          dryRun: { i, price: prices[i], span, stack: st.map(([p, s]) => `${p}:${s}`).join(",") },
        });
      }
      sb.add({ operation: "Return spans", javaLines: [7], pythonLines: [9], variables: { result: res }, dataStructures: { array: prices, ans: res }, explanation: `Spans: [${res.join(", ")}].`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 853, slug: "car-fleet", title: "Car Fleet", difficulty: "Medium", category: "stack",
    pattern: "Arrival Time Stack", visualizer: "stack", approachId: "car-fleet", approachName: "Sort Right-to-Left Arrival Times",
    timeComplexity: "O(n log n)", spaceComplexity: "O(n)",
    problem: "Cars cannot pass each other heading to target. Count how many fleets reach target.",
    intuition: ["Sort cars by starting position descending (closest to target first).", "Compute each car's arrival time = (target - pos) / speed.", "If a trailing car's arrival time > fleet head time, it starts a new fleet."],
    whyItWorks: "A faster car behind a slower car merges into the slower car's fleet and adopts its arrival time.",
    commonMistake: ["Using integer division truncates arrival times and merges distinct fleets."],
    edgeCases: ["Single car always forms 1 fleet"],
    followUp: ["Do you even need a stack?", "Just track maxTime seen so far in O(1) extra space."],
    hint: "Sort descending by position and count strictly increasing arrival times.",
    javaCode: `class Solution {
    public int carFleet(int target, int[] pos, int[] speed) {
        int n = pos.length;
        int[][] cars = new int[n][2];
        for (int i = 0; i < n; i++) { cars[i][0] = pos[i]; cars[i][1] = speed[i]; }
        Arrays.sort(cars, (a, b) -> b[0] - a[0]);
        double slow = 0; int fleets = 0;
        for (int[] c : cars) {
            double t = (double) (target - c[0]) / c[1];
            if (t > slow) { slow = t; fleets++; }
        }
        return fleets;
    }
}`,
    pythonCode: `class Solution:
    def carFleet(self, target: int, pos: list[int], speed: list[int]) -> int:
        cars = sorted(zip(pos, speed), reverse=True)
        slow = fleets = 0
        for p, s in cars:
            t = (target - p) / s
            if t > slow:
                slow = t
                fleets += 1
        return fleets`,
    inputFields: [
      { key: "target", label: "target", type: "number", placeholder: "12" },
      { key: "pos", label: "position", type: "number-array", placeholder: "[10,8,0,5,3]" },
      { key: "speed", label: "speed", type: "number-array", placeholder: "[2,4,1,1,3]" },
    ],
    examples: [{ name: "Example 1", inputLabel: "target=12, pos=[10,8,0,5,3], speed=[2,4,1,1,3]", input: { target: 12, pos: [10, 8, 0, 5, 3], speed: [2, 4, 1, 1, 3] }, expectedOutput: 3 }],
    dryRunColumns: ["pos", "speed", "time", "fleets"],
    simulate: (input) => {
      const target = numVal(input.target, 12);
      const pos = arrOfNum(input.pos, [10, 8, 0, 5, 3]);
      const speed = arrOfNum(input.speed, [2, 4, 1, 1, 3]);
      const cars = pos.map((p, i) => [p, speed[i]]).sort((a, b) => b[0] - a[0]);
      const st: string[] = [];
      let slow = 0, fleets = 0;
      const sb = new StepBuilder();
      for (const [p, s] of cars) {
        const t = (target - p) / s;
        const newFleet = t > slow;
        if (newFleet) { slow = t; fleets++; st.push(`t=${t.toFixed(1)}`); }
        sb.add({
          operation: newFleet ? `New fleet t=${t.toFixed(1)}` : `Merge (t=${t.toFixed(1)} <= ${slow.toFixed(1)})`,
          javaLines: [9, 10], pythonLines: [6, 7, 8, 9],
          variables: { pos: p, speed: s, time: Number(t.toFixed(2)), fleets },
          dataStructures: { array: cars.map(([cp, cs]) => `${cp}@${cs}`), arrayLabel: "sorted cars", stack: [...st], stackTitle: "fleet heads" },
          explanation: newFleet ? `Car at ${p} takes ${t.toFixed(2)}s > ${slow.toFixed(2)}s → new fleet #${fleets}.` : `Catches up to slower fleet ahead.`,
          isIterationBoundary: true,
          dryRun: { pos: p, speed: s, time: t.toFixed(1), fleets },
        });
      }
      sb.add({ operation: `Return ${fleets}`, javaLines: [12], pythonLines: [10], variables: { result: fleets }, dataStructures: { stack: [...st], stackTitle: "fleet heads" }, explanation: `Total fleets arriving: ${fleets}.`, output: fleets, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 394, slug: "decode-string", title: "Decode String", difficulty: "Medium", category: "stack",
    pattern: "Nested Multiplier Stack", visualizer: "stack", approachId: "decode-stack", approachName: "Context Stack",
    timeComplexity: "O(output)", spaceComplexity: "O(output)",
    problem: "Decode encoded string k[encoded_string] where brackets may be nested.",
    intuition: ["Maintain current string `cur` and repeat count `num`.", "On '[', push (cur, num) onto stack and reset both.", "On ']', pop (prev, k) and set cur = prev + cur * k."],
    whyItWorks: "Stack saves outer context before entering each nested bracket frame.",
    commonMistake: ["Parsing only single digits breaks multi-digit counts like '12[a]'."],
    edgeCases: ["Nested '3[a2[c]]' → 'accaccacc'"],
    followUp: ["Alternative approach?", "Recursive descent parsing using the call stack."],
    hint: "Save (prevStr, repeat) on '[' and expand on ']'.",
    javaCode: `class Solution {
    public String decodeString(String s) {
        Deque<String> strSt = new ArrayDeque<>();
        Deque<Integer> numSt = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') { strSt.push(cur.toString()); numSt.push(k); cur = new StringBuilder(); k = 0; }
            else if (c == ']') {
                StringBuilder prev = new StringBuilder(strSt.pop());
                int rep = numSt.pop();
                while (rep-- > 0) prev.append(cur);
                cur = prev;
            } else cur.append(c);
        }
        return cur.toString();
    }
}`,
    pythonCode: `class Solution:
    def decodeString(self, s: str) -> str:
        st: list[tuple[str, int]] = []
        cur, k = "", 0
        for c in s:
            if c.isdigit(): k = k * 10 + int(c)
            elif c == "[": st.append((cur, k)); cur, k = "", 0
            elif c == "]":
                prev, rep = st.pop()
                cur = prev + cur * rep
            else: cur += c
        return cur`,
    inputFields: [{ key: "s", label: "encoded", type: "string", placeholder: "3[a2[c]]" }],
    examples: [
      { name: "Nested", inputLabel: '"3[a2[c]]"', input: { s: "3[a2[c]]" }, expectedOutput: "accaccacc" },
      { name: "Flat", inputLabel: '"2[abc]3[cd]ef"', input: { s: "2[abc]3[cd]ef" }, expectedOutput: "abcabccdcdcdef" },
    ],
    dryRunColumns: ["i", "c", "k", "cur"],
    simulate: (input) => {
      const s = strVal(input.s, "3[a2[c]]");
      const st: [string, number][] = [];
      let cur = "", k = 0;
      const sb = new StepBuilder();
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (/\d/.test(c)) k = k * 10 + Number(c);
        else if (c === "[") { st.push([cur, k]); cur = ""; k = 0; }
        else if (c === "]") { const [prev, rep] = st.pop()!; cur = prev + cur.repeat(rep); }
        else cur += c;
        sb.add({
          operation: `char '${c}'`, javaLines: [8, 15], pythonLines: [6, 11],
          variables: { i, c, k, cur }, pointers: { i },
          dataStructures: { array: Array.from(s), arrayLabel: "s", stack: st.map(([ps, pk]) => `${pk}×"${ps}"`), stackTitle: "context stack", ans: cur },
          highlights: [{ target: "array", key: i, color: c === "]" ? "green" : c === "[" ? "purple" : "blue" }],
          explanation: `Processed '${c}' → cur="${cur}", k=${k}.`, isIterationBoundary: true,
          dryRun: { i, c, k, cur },
        });
      }
      sb.add({ operation: `Return "${cur}"`, javaLines: [17], pythonLines: [12], variables: { result: cur }, dataStructures: { array: Array.from(s), ans: cur }, explanation: `Decoded string: "${cur}".`, output: cur, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 895, slug: "maximum-frequency-stack", title: "Maximum Frequency Stack", difficulty: "Hard", category: "stack",
    pattern: "Frequency Group Stacks", visualizer: "stack", approachId: "freq-stack", approachName: "Map of Freq → Stack",
    timeComplexity: "O(1) push/pop", spaceComplexity: "O(n)",
    problem: "Design a stack-like structure where pop removes the most frequent element (ties broken by most recent).",
    intuition: ["Track freq[val] count and group[f] = stack of values at frequency f.", "On push(val), increment f = ++freq[val], push val to group[f], update maxFreq.", "On pop(), pop from group[maxFreq], decrement freq[val], drop maxFreq if empty."],
    whyItWorks: "Every occurrence remains stored at its exact frequency tier, giving O(1) push and O(1) tie-broken pop.",
    commonMistake: ["Removing val from lower frequency stacks breaks ties after pop."],
    edgeCases: ["Multiple pops drain down frequency tiers cleanly"],
    followUp: ["Why doesn't pop need a heap?", "maxFreq only changes by -1 when its bucket empties."],
    hint: "Keep one stack per frequency level 1..maxFreq.",
    javaCode: `class FreqStack {
    private final Map<Integer, Integer> freq = new HashMap<>();
    private final Map<Integer, Deque<Integer>> group = new HashMap<>();
    private int maxF = 0;
    public void push(int val) {
        int f = freq.merge(val, 1, Integer::sum);
        maxF = Math.max(maxF, f);
        group.computeIfAbsent(f, k -> new ArrayDeque<>()).push(val);
    }
    public int pop() {
        int val = group.get(maxF).pop();
        freq.put(val, maxF - 1);
        if (group.get(maxF).isEmpty()) maxF--;
        return val;
    }
}`,
    pythonCode: `class FreqStack:
    def __init__(self) -> None:
        self.freq: dict[int, int] = {}
        self.group: dict[int, list[int]] = {}
        self.max_f = 0
    def push(self, val: int) -> None:
        f = self.freq.get(val, 0) + 1
        self.freq[val] = f
        self.max_f = max(self.max_f, f)
        self.group.setdefault(f, []).append(val)
    def pop(self) -> int:
        val = self.group[self.max_f].pop()
        self.freq[val] -= 1
        if not self.group[self.max_f]:
            self.max_f -= 1
        return val`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["push 5","push 7","push 5","push 7","push 4","push 5","pop","pop","pop","pop"]' }],
    examples: [{ name: "Example 1", inputLabel: "push 5,7,5,7,4,5 then 4× pop", input: { ops: ["push 5", "push 7", "push 5", "push 7", "push 4", "push 5", "pop", "pop", "pop", "pop"] }, expectedOutput: [5, 7, 5, 4] }],
    dryRunColumns: ["op", "maxF", "popped"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["push 5", "push 7", "push 5", "push 7", "push 4", "push 5", "pop", "pop", "pop", "pop"]);
      const freq = new Map<number, number>();
      const group = new Map<number, number[]>();
      let maxF = 0;
      const out: number[] = [];
      const sb = new StepBuilder();
      const mapObj = () => Object.fromEntries(Array.from(group.entries()).map(([f, s]) => [`f=${f}`, `[${s.join(",")}]`]));
      for (const op of ops) {
        const [cmd, rv] = op.split(/\s+/);
        if (cmd === "push") {
          const val = Number(rv);
          const f = (freq.get(val) ?? 0) + 1;
          freq.set(val, f);
          maxF = Math.max(maxF, f);
          const list = group.get(f) ?? [];
          list.push(val);
          group.set(f, list);
          sb.add({
            operation: `push(${val}) → f=${f}`, javaLines: [6, 7, 8], pythonLines: [7, 8, 9, 10],
            variables: { op, val, f, maxF }, dataStructures: { map: mapObj(), mapTitle: "freq stacks", stack: group.get(maxF) ?? [], stackTitle: `top tier (f=${maxF})`, ans: [...out] },
            explanation: `Added ${val} at frequency tier ${f}; maxF=${maxF}.`, isIterationBoundary: true,
            dryRun: { op, maxF, popped: "-" },
          });
        } else {
          const val = group.get(maxF)!.pop()!;
          freq.set(val, freq.get(val)! - 1);
          if (group.get(maxF)!.length === 0) maxF--;
          out.push(val);
          sb.add({
            operation: `pop() → ${val}`, javaLines: [11, 12, 13, 14], pythonLines: [12, 13, 14, 15, 16],
            variables: { op, popped: val, maxF }, dataStructures: { map: mapObj(), mapTitle: "freq stacks", stack: group.get(maxF) ?? [], stackTitle: `top tier (f=${maxF})`, ans: [...out] },
            explanation: `Popped most frequent/recent value ${val}.`, isIterationBoundary: true,
            dryRun: { op, maxF, popped: val },
          });
        }
      }
      sb.add({ operation: "Return pop sequence", javaLines: [14], pythonLines: [16], variables: { result: out }, dataStructures: { map: mapObj(), ans: out }, explanation: `Pop sequence: [${out.join(", ")}].`, output: out, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 84, slug: "largest-rectangle-in-histogram", title: "Largest Rectangle in Histogram", difficulty: "Hard", category: "stack",
    pattern: "Monotonic Increasing Stack", visualizer: "stack", approachId: "hist-stack", approachName: "Increasing Bar Stack",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    problem: "Given bar heights of width 1, return the area of the largest rectangle inside the histogram.",
    intuition: ["Keep bar indices in increasing height order on a stack.", "Append a sentinel height 0 to flush remaining bars at the end.", "When h[i] < h[top], pop height and compute width = st.empty() ? i : i - st.peek() - 1."],
    whyItWorks: "When a shorter bar arrives, the popped bar's right boundary is i and its left boundary is the new stack top.",
    commonMistake: ["Forgetting to flush remaining bars on the stack after the loop."],
    edgeCases: ["Strictly increasing bars flush only at sentinel 0"],
    followUp: ["Related 2D problem?", "Maximal Rectangle (#85) runs this per matrix row."],
    hint: "Pop taller bars when a shorter bar arrives and multiply by spanned width.",
    javaCode: `class Solution {
    public int largestRectangleArea(int[] heights) {
        Deque<Integer> st = new ArrayDeque<>();
        int best = 0, n = heights.length;
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights[i];
            while (!st.isEmpty() && h < heights[st.peek()]) {
                int ht = heights[st.pop()];
                int w = st.isEmpty() ? i : i - st.peek() - 1;
                best = Math.max(best, ht * w);
            }
            st.push(i);
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def largestRectangleArea(self, heights: list[int]) -> int:
        st: list[int] = []
        best = 0
        for i in range(len(heights) + 1):
            h = 0 if i == len(heights) else heights[i]
            while st and h < heights[st[-1]]:
                ht = heights[st.pop()]
                w = i if not st else i - st[-1] - 1
                best = max(best, ht * w)
            st.append(i)
        return best`,
    inputFields: [{ key: "heights", label: "heights", type: "number-array", placeholder: "[2,1,5,6,2,3]" }],
    examples: [{ name: "Example 1", inputLabel: "[2,1,5,6,2,3]", input: { heights: [2, 1, 5, 6, 2, 3] }, expectedOutput: 10 }],
    dryRunColumns: ["i", "h", "stack", "best"],
    simulate: (input) => {
      const heights = arrOfNum(input.heights, [2, 1, 5, 6, 2, 3]);
      const st: number[] = [];
      let best = 0;
      const sb = new StepBuilder();
      for (let i = 0; i <= heights.length; i++) {
        const h = i === heights.length ? 0 : heights[i];
        while (st.length && h < heights[st[st.length - 1]]) {
          const idx = st.pop()!;
          const ht = heights[idx];
          const w = st.length === 0 ? i : i - st[st.length - 1] - 1;
          best = Math.max(best, ht * w);
          sb.add({
            operation: `Pop h=${ht}, w=${w} → area=${ht * w}`, javaLines: [8, 9, 10], pythonLines: [8, 9, 10],
            variables: { i, ht, w, area: ht * w, best }, pointers: { i: Math.min(i, heights.length - 1) },
            dataStructures: { array: heights, arrayLabel: "heights", stack: st.map((x) => `${x}:${heights[x]}`), stackTitle: "increasing stack" },
            highlights: [{ target: "array", key: idx, color: "green", label: `${ht * w}` }],
            explanation: `Bar ${idx} (height ${ht}) spans width ${w} → area ${ht * w}; best=${best}.`,
            dryRun: { i, h, stack: JSON.stringify(st), best },
          });
        }
        st.push(i);
      }
      sb.add({ operation: `Return ${best}`, javaLines: [14], pythonLines: [12], variables: { result: best }, dataStructures: { array: heights }, explanation: `Largest rectangle area is ${best}.`, output: best, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 704, slug: "binary-search", title: "Binary Search", difficulty: "Easy", category: "binary-search",
    pattern: "Classic Midpoint Search", visualizer: "binary-search", approachId: "classic-bs", approachName: "Iterative Binary Search",
    timeComplexity: "O(log n)", spaceComplexity: "O(1)",
    problem: "Return the index of target in sorted nums, or -1 if absent, in O(log n) time.",
    intuition: ["Maintain closed range [l, r].", "Check mid = l + (r - l) / 2.", "Discard the half that cannot hold target."],
    whyItWorks: "Each comparison cuts the remaining sorted search space in half.",
    commonMistake: ["Using l < r instead of l <= r skips checking the final single element."],
    edgeCases: ["Target missing → -1", "Single-element match"],
    followUp: ["Why l + (r - l) / 2?", "Prevents integer overflow in fixed-width 32-bit languages."],
    hint: "Halve [l, r] using mid until found or l > r.",
    javaCode: `class Solution {
    public int search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
            int m = l + (r - l) / 2;
            if (nums[m] == target) return m;
            if (nums[m] < target) l = m + 1;
            else r = m - 1;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def search(self, nums: list[int], target: int) -> int:
        l, r = 0, len(nums) - 1
        while l <= r:
            m = (l + r) // 2
            if nums[m] == target: return m
            if nums[m] < target: l = m + 1
            else: r = m - 1
        return -1`,
    inputFields: [{ key: "nums", label: "nums (sorted)", type: "number-array", placeholder: "[-1,0,3,5,9,12]" }, { key: "target", label: "target", type: "number", placeholder: "9" }],
    examples: [
      { name: "Found", inputLabel: "[-1,0,3,5,9,12], target=9", input: { nums: [-1, 0, 3, 5, 9, 12], target: 9 }, expectedOutput: 4 },
      { name: "Missing", inputLabel: "[-1,0,3,5,9,12], target=2", input: { nums: [-1, 0, 3, 5, 9, 12], target: 2 }, expectedOutput: -1 },
    ],
    dryRunColumns: ["l", "m", "r", "nums[m]"],
    simulate: (input) => {
      const a = arrOfNum(input.nums, [-1, 0, 3, 5, 9, 12]);
      const t = numVal(input.target, 9);
      let l = 0, r = a.length - 1;
      const sb = new StepBuilder();
      while (l <= r) {
        const m = (l + r) >> 1;
        const hit = a[m] === t;
        sb.add({
          operation: hit ? `Found at ${m}` : `${a[m]} ${a[m] < t ? "<" : ">"} ${t}`,
          javaLines: hit ? [6] : [5, 7, 8], pythonLines: hit ? [6] : [5, 7, 8],
          variables: { l, m, r, midVal: a[m], target: t }, pointers: { l, m, r },
          dataStructures: { array: a, arrayLabel: "nums", windowRange: [l, r] },
          highlights: [{ target: "array", key: m, color: hit ? "green" : "yellow", label: "mid" }],
          explanation: hit ? `nums[${m}] == ${t} — return ${m}.` : a[m] < t ? `Go right: l=${m + 1}.` : `Go left: r=${m - 1}.`,
          output: hit ? m : undefined, isOutputStep: hit, isIterationBoundary: true,
          dryRun: { l, m, r, "nums[m]": a[m] },
        });
        if (hit) return sb.build();
        if (a[m] < t) l = m + 1; else r = m - 1;
      }
      sb.add({ operation: "Return -1", javaLines: [10], pythonLines: [9], variables: { result: -1 }, dataStructures: { array: a }, explanation: `${t} not found.`, output: -1, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 374, slug: "guess-number-higher-or-lower", title: "Guess Number Higher or Lower", difficulty: "Easy", category: "binary-search",
    pattern: "Interactive Range Halving", visualizer: "binary-search", approachId: "guess-bs", approachName: "Binary Search Oracle",
    timeComplexity: "O(log n)", spaceComplexity: "O(1)",
    problem: "Find the picked number in [1, n] using guess(num) returning -1 (too high), 1 (too low), or 0 (correct).",
    intuition: ["Start with l = 1, r = n.", "Query mid; if guess(mid) == -1 lower r, if == 1 raise l.", "Return mid when guess(mid) == 0."],
    whyItWorks: "Every oracle response eliminates half of the remaining candidate interval.",
    commonMistake: ["Reversing the sign of guess(): -1 means pick < num (search left)."],
    edgeCases: ["pick = 1 or pick = n"],
    followUp: ["Can ternary search beat binary search?", "No — worst-case comparisons are worse than binary search."],
    hint: "guess(m) == -1 means m is too high → r = m - 1.",
    javaCode: `class Solution extends GuessGame {
    public int guessNumber(int n) {
        int l = 1, r = n;
        while (l <= r) {
            int m = l + (r - l) / 2;
            int g = guess(m);
            if (g == 0) return m;
            if (g < 0) r = m - 1;
            else l = m + 1;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def guessNumber(self, n: int) -> int:
        l, r = 1, n
        while l <= r:
            m = (l + r) // 2
            g = guess(m)
            if g == 0: return m
            if g < 0: r = m - 1
            else: l = m + 1
        return -1`,
    inputFields: [{ key: "n", label: "n", type: "number", placeholder: "10" }, { key: "pick", label: "pick", type: "number", placeholder: "6" }],
    examples: [{ name: "n=10, pick=6", inputLabel: "n=10, pick=6", input: { n: 10, pick: 6 }, expectedOutput: 6 }],
    dryRunColumns: ["l", "m", "r", "guess"],
    simulate: (input) => {
      const n = numVal(input.n, 10), pick = numVal(input.pick, 6);
      const arr = Array.from({ length: Math.min(n, 20) }, (_, i) => i + 1);
      let l = 1, r = n;
      const sb = new StepBuilder();
      while (l <= r) {
        const m = l + Math.floor((r - l) / 2);
        const g = m === pick ? 0 : m > pick ? -1 : 1;
        sb.add({
          operation: g === 0 ? `Picked ${m}!` : `guess(${m}) = ${g}`, javaLines: g === 0 ? [7] : [6, 8, 9], pythonLines: g === 0 ? [7] : [6, 8, 9],
          variables: { l, m, r, guess: g }, dataStructures: { array: arr, arrayLabel: "1..n" },
          explanation: g === 0 ? `Found pick = ${m}.` : g < 0 ? `${m} is too high → r=${m - 1}.` : `${m} is too low → l=${m + 1}.`,
          output: g === 0 ? m : undefined, isOutputStep: g === 0, isIterationBoundary: true,
          dryRun: { l, m, r, guess: g },
        });
        if (g === 0) return sb.build();
        if (g < 0) r = m - 1; else l = m + 1;
      }
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 875, slug: "koko-eating-bananas", title: "Koko Eating Bananas", difficulty: "Medium", category: "binary-search",
    pattern: "Binary Search on Answer", visualizer: "binary-search", approachId: "koko-bs", approachName: "Search Minimum Speed k",
    timeComplexity: "O(n log max(piles))", spaceComplexity: "O(1)",
    problem: "Find the minimum integer eating speed k so Koko finishes all piles within h hours.",
    intuition: ["Speed lies in [1, max(piles)].", "For candidate speed m, hours = Σ ceil(pile / m).", "If hours <= h, m is feasible — try slower (r = m); else faster (l = m + 1)."],
    whyItWorks: "Total hours decreases monotonically as speed increases, enabling binary search on k.",
    commonMistake: ["Starting l = 0 causes division by zero."],
    edgeCases: ["h == piles.length requires speed = max(piles)"],
    followUp: ["How to compute ceil(p/m) in integer math?", "(p + m - 1) / m."],
    hint: "Binary search k in [1, max(piles)] checking hours <= h.",
    javaCode: `class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int l = 1, r = 0;
        for (int p : piles) r = Math.max(r, p);
        while (l < r) {
            int m = (l + r) >>> 1;
            long hrs = 0;
            for (int p : piles) hrs += (p + m - 1) / m;
            if (hrs <= h) r = m;
            else l = m + 1;
        }
        return l;
    }
}`,
    pythonCode: `class Solution:
    def minEatingSpeed(self, piles: list[int], h: int) -> int:
        l, r = 1, max(piles)
        while l < r:
            m = (l + r) // 2
            hrs = sum((p + m - 1) // m for p in piles)
            if hrs <= h: r = m
            else: l = m + 1
        return l`,
    inputFields: [{ key: "piles", label: "piles", type: "number-array", placeholder: "[3,6,7,11]" }, { key: "h", label: "h", type: "number", placeholder: "8" }],
    examples: [{ name: "Example 1", inputLabel: "[3,6,7,11], h=8", input: { piles: [3, 6, 7, 11], h: 8 }, expectedOutput: 4 }],
    dryRunColumns: ["l", "m", "r", "hrs"],
    simulate: (input) => {
      const piles = arrOfNum(input.piles, [3, 6, 7, 11]);
      const h = numVal(input.h, 8);
      let l = 1, r = Math.max(...piles);
      const sb = new StepBuilder();
      while (l < r) {
        const m = (l + r) >> 1;
        const hrs = piles.reduce((a, p) => a + Math.ceil(p / m), 0);
        const ok = hrs <= h;
        sb.add({
          operation: `speed=${m} → ${hrs}h (${ok ? "ok" : "slow"})`, javaLines: [8, 9, 10], pythonLines: [6, 7, 8],
          variables: { l, m, r, hrs, h }, dataStructures: { array: piles, arrayLabel: "piles" },
          condition: `${hrs} <= ${h}`, conditionResult: ok,
          explanation: ok ? `${m} finishes in ${hrs}h <= ${h} — try slower.` : `${hrs}h > ${h} — need faster speed.`,
          isIterationBoundary: true, dryRun: { l, m, r, hrs },
        });
        if (ok) r = m; else l = m + 1;
      }
      sb.add({ operation: `Return ${l}`, javaLines: [12], pythonLines: [9], variables: { result: l }, dataStructures: { array: piles }, explanation: `Minimum eating speed is ${l}.`, output: l, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1011, slug: "capacity-to-ship-packages-within-d-days", title: "Capacity To Ship Packages Within D Days", difficulty: "Medium", category: "binary-search",
    pattern: "Feasibility Binary Search", visualizer: "binary-search", approachId: "ship-bs", approachName: "Binary Search Ship Capacity",
    timeComplexity: "O(n log sum(weights))", spaceComplexity: "O(1)",
    problem: "Find the least ship weight capacity needed to ship ordered packages within days.",
    intuition: ["Lower bound l = max(weights); upper bound r = sum(weights).", "Simulate greedy daily loading for capacity m.", "If needed days <= D, try smaller (r = m); else l = m + 1."],
    whyItWorks: "Higher capacity never increases the number of days needed, giving monotonicity.",
    commonMistake: ["Setting l = 1 allows capacities smaller than the heaviest single package."],
    edgeCases: ["days = 1 requires capacity = sum(weights)"],
    followUp: ["Same pattern as?", "Split Array Largest Sum (#410)."],
    hint: "Search [max(w), sum(w)] checking greedy day count <= days.",
    javaCode: `class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int l = 0, r = 0;
        for (int w : weights) { l = Math.max(l, w); r += w; }
        while (l < r) {
            int m = (l + r) >>> 1, d = 1, cur = 0;
            for (int w : weights) {
                if (cur + w > m) { d++; cur = 0; }
                cur += w;
            }
            if (d <= days) r = m; else l = m + 1;
        }
        return l;
    }
}`,
    pythonCode: `class Solution:
    def shipWithinDays(self, weights: list[int], days: int) -> int:
        l, r = max(weights), sum(weights)
        while l < r:
            m = (l + r) // 2
            d, cur = 1, 0
            for w in weights:
                if cur + w > m:
                    d += 1; cur = 0
                cur += w
            if d <= days: r = m
            else: l = m + 1
        return l`,
    inputFields: [{ key: "weights", label: "weights", type: "number-array", placeholder: "[1,2,3,4,5,6,7,8,9,10]" }, { key: "days", label: "days", type: "number", placeholder: "5" }],
    examples: [{ name: "Example 1", inputLabel: "[1..10], days=5", input: { weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 }, expectedOutput: 15 }],
    dryRunColumns: ["l", "m", "r", "days"],
    simulate: (input) => {
      const ws = arrOfNum(input.weights, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const days = numVal(input.days, 5);
      let l = Math.max(...ws), r = ws.reduce((a, b) => a + b, 0);
      const sb = new StepBuilder();
      while (l < r) {
        const m = (l + r) >> 1;
        let d = 1, cur = 0;
        for (const w of ws) { if (cur + w > m) { d++; cur = 0; } cur += w; }
        const ok = d <= days;
        sb.add({
          operation: `cap=${m} → ${d}d`, javaLines: [8, 11], pythonLines: [8, 11, 12],
          variables: { l, m, r, neededDays: d, targetDays: days }, dataStructures: { array: ws, arrayLabel: "weights" },
          condition: `${d} <= ${days}`, conditionResult: ok,
          explanation: ok ? `Capacity ${m} finishes in ${d} days — try smaller.` : `Needs ${d} days > ${days} — raise capacity.`,
          isIterationBoundary: true, dryRun: { l, m, r, days: d },
        });
        if (ok) r = m; else l = m + 1;
      }
      sb.add({ operation: `Return ${l}`, javaLines: [13], pythonLines: [13], variables: { result: l }, dataStructures: { array: ws }, explanation: `Minimum ship capacity is ${l}.`, output: l, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 81, slug: "search-in-rotated-sorted-array-ii", title: "Search in Rotated Sorted Array II", difficulty: "Medium", category: "binary-search",
    pattern: "Rotated Search w/ Duplicates", visualizer: "binary-search", approachId: "rotated-ii", approachName: "Half-Sorted + Dup Shrink",
    timeComplexity: "O(log n) avg / O(n) worst", spaceComplexity: "O(1)",
    problem: "Return true if target exists in a rotated sorted array that may contain duplicates.",
    intuition: ["If nums[mid] == target return true.", "When nums[l] == nums[mid] == nums[r], shrink both ends (l++, r--).", "Otherwise one half is definitely sorted — test whether target lies inside it."],
    whyItWorks: "Ambiguous duplicates hide which half is sorted; shrinking equal boundaries safely restores progress.",
    commonMistake: ["Not handling nums[l] == nums[mid] == nums[r] picks the wrong half on [1,0,1,1,1]."],
    edgeCases: ["All equal elements except one target"],
    followUp: ["Worst-case complexity?", "O(n) when almost all elements are identical."],
    hint: "Shrink l++ and r-- when nums[l] == nums[m] == nums[r].",
    javaCode: `class Solution {
    public boolean search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
            int m = (l + r) >>> 1;
            if (nums[m] == target) return true;
            if (nums[l] == nums[m] && nums[m] == nums[r]) { l++; r--; }
            else if (nums[l] <= nums[m]) {
                if (nums[l] <= target && target < nums[m]) r = m - 1; else l = m + 1;
            } else {
                if (nums[m] < target && target <= nums[r]) l = m + 1; else r = m - 1;
            }
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def search(self, nums: list[int], target: int) -> bool:
        l, r = 0, len(nums) - 1
        while l <= r:
            m = (l + r) // 2
            if nums[m] == target: return True
            if nums[l] == nums[m] == nums[r]:
                l += 1; r -= 1
            elif nums[l] <= nums[m]:
                if nums[l] <= target < nums[m]: r = m - 1
                else: l = m + 1
            else:
                if nums[m] < target <= nums[r]: l = m + 1
                else: r = m - 1
        return False`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[2,5,6,0,0,1,2]" }, { key: "target", label: "target", type: "number", placeholder: "0" }],
    examples: [
      { name: "Found", inputLabel: "[2,5,6,0,0,1,2], t=0", input: { nums: [2, 5, 6, 0, 0, 1, 2], target: 0 }, expectedOutput: true },
      { name: "Missing", inputLabel: "[2,5,6,0,0,1,2], t=3", input: { nums: [2, 5, 6, 0, 0, 1, 2], target: 3 }, expectedOutput: false },
    ],
    dryRunColumns: ["l", "m", "r", "action"],
    simulate: (input) => {
      const a = arrOfNum(input.nums, [2, 5, 6, 0, 0, 1, 2]);
      const t = numVal(input.target, 0);
      let l = 0, r = a.length - 1;
      const sb = new StepBuilder();
      while (l <= r) {
        const m = (l + r) >> 1;
        if (a[m] === t) {
          sb.add({ operation: `Found ${t} at ${m}`, javaLines: [6], pythonLines: [6], variables: { l, m, r, result: true }, pointers: { l, m, r }, dataStructures: { array: a, arrayLabel: "nums" }, highlights: [{ target: "array", key: m, color: "green" }], explanation: `nums[${m}] == ${t}.`, output: true, isOutputStep: true, dryRun: { l, m, r, action: "true" } });
          return sb.build();
        }
        let action = "";
        if (a[l] === a[m] && a[m] === a[r]) { l++; r--; action = "shrink dups"; }
        else if (a[l] <= a[m]) { if (a[l] <= t && t < a[m]) { r = m - 1; action = "left half"; } else { l = m + 1; action = "right half"; } }
        else { if (a[m] < t && t <= a[r]) { l = m + 1; action = "right half"; } else { r = m - 1; action = "left half"; } }
        sb.add({ operation: action, javaLines: [7, 9, 11], pythonLines: [8, 10, 13], variables: { l, m, r, target: t }, pointers: { l, m, r }, dataStructures: { array: a, arrayLabel: "nums", windowRange: [Math.max(0, l), Math.max(0, r)] }, explanation: `Mid ${a[m]} != ${t} → ${action}.`, isIterationBoundary: true, dryRun: { l, m, r, action } });
      }
      sb.add({ operation: "Return false", javaLines: [14], pythonLines: [15], variables: { result: false }, dataStructures: { array: a }, explanation: `${t} not found.`, output: false, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 981, slug: "time-based-key-value-store", title: "Time Based Key-Value Store", difficulty: "Medium", category: "binary-search",
    pattern: "Map + Upper Bound Search", visualizer: "hashmap", approachId: "timemap-bs", approachName: "Sorted Timestamp List + BS",
    timeComplexity: "O(1) set, O(log n) get", spaceComplexity: "O(n)",
    problem: "Store (key, value, timestamp) entries and return the latest value with timestamp_prev <= timestamp.",
    intuition: ["Timestamps arrive strictly increasing per key, so append to a list.", "On get(key, ts), binary search the rightmost entry <= ts.", "Return empty string if no entry exists at or before ts."],
    whyItWorks: "Monotonic insertion order keeps per-key lists sorted automatically without sorting.",
    commonMistake: ["Using linear scan on get() times out when many writes occur per key."],
    edgeCases: ["get before earliest timestamp returns ''"],
    followUp: ["What if timestamps arrive out of order?", "Use TreeMap / bisect.insort."],
    hint: "Binary search the rightmost timestamp <= query.",
    javaCode: `class TimeMap {
    private final Map<String, List<String[]>> map = new HashMap<>();
    public void set(String k, String v, int ts) {
        map.computeIfAbsent(k, x -> new ArrayList<>()).add(new String[]{String.valueOf(ts), v});
    }
    public String get(String k, int ts) {
        List<String[]> list = map.get(k);
        if (list == null) return "";
        int l = 0, r = list.size() - 1; String res = "";
        while (l <= r) {
            int m = (l + r) >>> 1;
            if (Integer.parseInt(list.get(m)[0]) <= ts) { res = list.get(m)[1]; l = m + 1; }
            else r = m - 1;
        }
        return res;
    }
}`,
    pythonCode: `class TimeMap:
    def __init__(self) -> None:
        self.map: dict[str, list[tuple[int, str]]] = {}
    def set(self, k: str, v: str, ts: int) -> None:
        self.map.setdefault(k, []).append((ts, v))
    def get(self, k: str, ts: int) -> str:
        arr = self.map.get(k, [])
        l, r, res = 0, len(arr) - 1, ""
        while l <= r:
            m = (l + r) // 2
            if arr[m][0] <= ts:
                res = arr[m][1]; l = m + 1
            else: r = m - 1
        return res`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["set foo bar 1","get foo 1","get foo 3","set foo bar2 4","get foo 4","get foo 5"]' }],
    examples: [{ name: "Example 1", inputLabel: "set/get foo timestamps", input: { ops: ["set foo bar 1", "get foo 1", "get foo 3", "set foo bar2 4", "get foo 4", "get foo 5"] }, expectedOutput: ["bar", "bar", "bar2", "bar2"] }],
    dryRunColumns: ["op", "res"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["set foo bar 1", "get foo 1", "get foo 3", "set foo bar2 4", "get foo 4", "get foo 5"]);
      const map = new Map<string, [number, string][]>();
      const out: string[] = [];
      const sb = new StepBuilder();
      const view = () => Object.fromEntries(Array.from(map.entries()).map(([k, list]) => [k, list.map(([t, v]) => `${t}:${v}`).join(", ")]));
      for (const op of ops) {
        const parts = op.split(/\s+/);
        if (parts[0] === "set") {
          const [, k, v, ts] = parts;
          const list = map.get(k) ?? []; list.push([Number(ts), v]); map.set(k, list);
          sb.add({ operation: `set(${k},${v},${ts})`, javaLines: [4], pythonLines: [5], variables: { op }, dataStructures: { map: view(), mapTitle: "timeline map", ans: [...out] }, explanation: `Appended (${ts}, "${v}") to key "${k}".`, isIterationBoundary: true, dryRun: { op, res: "ok" } });
        } else {
          const [, k, rts] = parts;
          const ts = Number(rts);
          const list = map.get(k) ?? [];
          let l = 0, r = list.length - 1, found = "";
          while (l <= r) { const m = (l + r) >> 1; if (list[m][0] <= ts) { found = list[m][1]; l = m + 1; } else r = m - 1; }
          out.push(found);
          sb.add({ operation: `get(${k},${ts}) → "${found}"`, javaLines: [12, 15], pythonLines: [12, 14], variables: { op, found }, dataStructures: { map: view(), mapTitle: "timeline map", ans: [...out] }, explanation: `Rightmost timestamp <= ${ts} gives "${found}".`, isIterationBoundary: true, dryRun: { op, res: found } });
        }
      }
      sb.add({ operation: "Return gets", javaLines: [15], pythonLines: [14], variables: { result: out }, dataStructures: { map: view(), ans: out }, explanation: `Lookup results: ${JSON.stringify(out)}.`, output: out, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 410, slug: "split-array-largest-sum", title: "Split Array Largest Sum", difficulty: "Hard", category: "binary-search",
    pattern: "Binary Search on Min Max Sum", visualizer: "binary-search", approachId: "split-bs", approachName: "Binary Search Max Subarray Sum",
    timeComplexity: "O(n log sum)", spaceComplexity: "O(1)",
    problem: "Split nums into k non-empty contiguous subarrays to minimize the largest subarray sum.",
    intuition: ["Bounds: l = max(nums), r = sum(nums).", "Count minimum pieces needed for cap m greedily.", "If pieces <= k, lower r = m; else raise l = m + 1."],
    whyItWorks: "Greedy packing minimizes piece count for any fixed cap, and piece count is monotonic in cap.",
    commonMistake: ["Using DP costs O(n²·k), whereas binary search runs in O(n log sum)."],
    edgeCases: ["k == n returns max(nums)"],
    followUp: ["Equivalent problem?", "Capacity To Ship Packages (#1011)."],
    hint: "Binary search the cap in [max(nums), sum(nums)].",
    javaCode: `class Solution {
    public int splitArray(int[] nums, int k) {
        int l = 0, r = 0;
        for (int x : nums) { l = Math.max(l, x); r += x; }
        while (l < r) {
            int m = (l + r) >>> 1, pieces = 1, sum = 0;
            for (int x : nums) {
                if (sum + x > m) { pieces++; sum = 0; }
                sum += x;
            }
            if (pieces <= k) r = m; else l = m + 1;
        }
        return l;
    }
}`,
    pythonCode: `class Solution:
    def splitArray(self, nums: list[int], k: int) -> int:
        l, r = max(nums), sum(nums)
        while l < r:
            m = (l + r) // 2
            pieces, s = 1, 0
            for x in nums:
                if s + x > m:
                    pieces += 1; s = 0
                s += x
            if pieces <= k: r = m
            else: l = m + 1
        return l`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[7,2,5,10,8]" }, { key: "k", label: "k", type: "number", placeholder: "2" }],
    examples: [{ name: "Example 1", inputLabel: "[7,2,5,10,8], k=2", input: { nums: [7, 2, 5, 10, 8], k: 2 }, expectedOutput: 18 }],
    dryRunColumns: ["l", "m", "r", "pieces"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [7, 2, 5, 10, 8]);
      const k = numVal(input.k, 2);
      let l = Math.max(...nums), r = nums.reduce((a, b) => a + b, 0);
      const sb = new StepBuilder();
      while (l < r) {
        const m = (l + r) >> 1;
        let pieces = 1, s = 0;
        for (const x of nums) { if (s + x > m) { pieces++; s = 0; } s += x; }
        const ok = pieces <= k;
        sb.add({
          operation: `cap=${m} → ${pieces} parts`, javaLines: [8, 11], pythonLines: [8, 11, 12],
          variables: { l, m, r, pieces, k }, dataStructures: { array: nums, arrayLabel: "nums" },
          condition: `${pieces} <= ${k}`, conditionResult: ok,
          explanation: ok ? `${pieces} <= ${k} — try tighter cap.` : `${pieces} > ${k} — raise cap.`,
          isIterationBoundary: true, dryRun: { l, m, r, pieces },
        });
        if (ok) r = m; else l = m + 1;
      }
      sb.add({ operation: `Return ${l}`, javaLines: [13], pythonLines: [13], variables: { result: l }, dataStructures: { array: nums }, explanation: `Minimized largest subarray sum is ${l}.`, output: l, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1095, slug: "find-in-mountain-array", title: "Find in Mountain Array", difficulty: "Hard", category: "binary-search",
    pattern: "Peak + Dual Binary Search", visualizer: "binary-search", approachId: "mountain-bs", approachName: "3 Binary Searches",
    timeComplexity: "O(log n)", spaceComplexity: "O(1)",
    problem: "Find the smallest index of target in a strictly unimodal mountain array (ascending then descending).",
    intuition: ["Binary search the peak index where a[m] < a[m+1].", "Binary search ascending left side [0, peak].", "If missing, binary search descending right side [peak+1, n-1]."],
    whyItWorks: "Checking left before right guarantees the minimum matching index in at most 3 log n queries.",
    commonMistake: ["Forgetting to reverse the inequality on the descending right half."],
    edgeCases: ["Target on both slopes returns left-slope index"],
    followUp: ["Query budget?", "<= 3 * ceil(log2 n) calls, well under LeetCode's 100-call cap."],
    hint: "Find peak, search left slope ascending, then right slope descending.",
    javaCode: `class Solution {
    public int findInMountainArray(int target, MountainArray a) {
        int n = a.length(), l = 1, r = n - 2;
        while (l < r) {
            int m = (l + r) >>> 1;
            if (a.get(m) < a.get(m + 1)) l = m + 1; else r = m;
        }
        int peak = l;
        int idx = bs(a, target, 0, peak, true);
        return idx != -1 ? idx : bs(a, target, peak + 1, n - 1, false);
    }
    private int bs(MountainArray a, int t, int l, int r, boolean asc) {
        while (l <= r) {
            int m = (l + r) >>> 1, v = a.get(m);
            if (v == t) return m;
            if (asc ? v < t : v > t) l = m + 1; else r = m - 1;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def findInMountainArray(self, target: int, a: "MountainArray") -> int:
        n = a.length()
        l, r = 1, n - 2
        while l < r:
            m = (l + r) // 2
            if a.get(m) < a.get(m + 1): l = m + 1
            else: r = m
        peak = l
        def bs(lo: int, hi: int, asc: bool) -> int:
            while lo <= hi:
                m = (lo + hi) // 2
                v = a.get(m)
                if v == target: return m
                if (v < target) if asc else (v > target): lo = m + 1
                else: hi = m - 1
            return -1
        idx = bs(0, peak, True)
        return idx if idx != -1 else bs(peak + 1, n - 1, False)`,
    inputFields: [{ key: "arr", label: "mountain", type: "number-array", placeholder: "[1,2,3,4,5,3,1]" }, { key: "target", label: "target", type: "number", placeholder: "3" }],
    examples: [{ name: "Both Slopes", inputLabel: "[1,2,3,4,5,3,1], t=3", input: { arr: [1, 2, 3, 4, 5, 3, 1], target: 3 }, expectedOutput: 2 }],
    dryRunColumns: ["phase", "l..r", "m", "val"],
    simulate: (input) => {
      const a = arrOfNum(input.arr, [1, 2, 3, 4, 5, 3, 1]);
      const t = numVal(input.target, 3);
      const sb = new StepBuilder();
      let l = 1, r = a.length - 2;
      while (l < r) {
        const m = (l + r) >> 1;
        if (a[m] < a[m + 1]) l = m + 1; else r = m;
      }
      const peak = l;
      sb.add({ operation: `Peak at index ${peak} (${a[peak]})`, javaLines: [8], pythonLines: [9], variables: { peak, peakVal: a[peak] }, pointers: { peak }, dataStructures: { array: a, arrayLabel: "mountain" }, highlights: [{ target: "array", key: peak, color: "purple", label: "peak" }], explanation: `Located mountain peak at index ${peak}.`, dryRun: { phase: "peak", "l..r": `${peak}`, m: peak, val: a[peak] } });
      const search = (lo: number, hi: number, asc: boolean) => {
        while (lo <= hi) {
          const m = (lo + hi) >> 1;
          const v = a[m];
          sb.add({ operation: `${asc ? "Left" : "Right"} mid=${m} (${v})`, javaLines: [14, 15], pythonLines: [12, 13, 14], variables: { lo, hi, m, val: v }, pointers: { l: lo, m, r: hi }, dataStructures: { array: a, arrayLabel: "mountain", windowRange: [lo, hi] }, highlights: [{ target: "array", key: m, color: v === t ? "green" : "yellow" }], explanation: v === t ? `Found ${t} at ${m}.` : `Continue searching.`, isIterationBoundary: true, dryRun: { phase: asc ? "asc" : "desc", "l..r": `${lo}..${hi}`, m, val: v } });
          if (v === t) return m;
          if (asc ? v < t : v > t) lo = m + 1; else hi = m - 1;
        }
        return -1;
      };
      const leftIdx = search(0, peak, true);
      const ans = leftIdx !== -1 ? leftIdx : search(peak + 1, a.length - 1, false);
      sb.add({ operation: `Return ${ans}`, javaLines: [10], pythonLines: [19], variables: { result: ans }, dataStructures: { array: a }, explanation: `Smallest matching index is ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),
];
