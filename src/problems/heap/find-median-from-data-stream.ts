import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class MedianFinder {
    private PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());
    private PriorityQueue<Integer> hi = new PriorityQueue<>();
    public void addNum(int num) {
        lo.offer(num);
        hi.offer(lo.poll());
        if (lo.size() < hi.size()) lo.offer(hi.poll());
    }
    public double findMedian() {
        return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;
    }
}`;

const PYTHON = `class MedianFinder:
    def __init__(self):
        self.lo: list[int] = []  # max-heap (negated)
        self.hi: list[int] = []  # min-heap
    def addNum(self, num: int) -> None:
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.lo) < len(self.hi):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def findMedian(self) -> float:
        return float(-self.lo[0]) if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2.0`;

export const findMedianStreamProblem: ProblemDefinition = {
  id: 295,
  slug: "find-median-from-data-stream",
  title: "Find Median from Data Stream",
  difficulty: "Hard",
  category: "heap",
  pattern: "Two Balanced Heaps",
  visualizer: "heap",
  leetcodeUrl: "https://leetcode.com/problems/find-median-from-data-stream/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-median-from-data-stream/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0295.Find%20Median%20from%20Data%20Stream" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/295/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-median-in-a-data-stream" },
  ],
  explanation: {
    problem: "Design a data structure supporting addNum(num) and findMedian() efficiently on a growing stream.",
    intuition: ["Split the stream into two halves: max-heap lo (lower half) and min-heap hi (upper half).", "Always keep every element in lo <= every element in hi.", "Keep sizes balanced so lo.size() is equal to or 1 greater than hi.size()."],
    whyItWorks: "The median sits directly at lo.peek() (odd count) or the average of lo.peek() and hi.peek() (even count).",
    commonMistake: ["Inserting directly into hi without routing through lo breaks the ordering invariant."],
    edgeCases: ["Single element → lo.peek()"],
    followUps: [{ question: "What if all numbers lie in [0, 100]?", answer: "Use a 101-bucket frequency array for O(1) addNum and findMedian." }],
    hints: ["Keep lower half in a max-heap and upper half in a min-heap."],
  },
  inputFields: [{ key: "nums", label: "stream", type: "number-array", placeholder: "1, 2, 3" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length > 0 ? null : "Provide a non-empty number stream."),
  examples: [
    { name: "[1, 2, 3]", inputLabel: "stream = [1, 2, 3]", input: { nums: [1, 2, 3] }, expectedOutput: 2 },
    { name: "[5, 2, 8, 4]", inputLabel: "stream = [5, 2, 8, 4]", input: { nums: [5, 2, 8, 4] }, expectedOutput: 4.5 },
  ],
  approaches: [
    {
      id: "two-heaps",
      name: "Two Heaps",
      isOptimal: true,
      timeComplexity: "O(log n) add, O(1) median",
      spaceComplexity: "O(n)",
      intuition: ["Route every insert through lo→hi, then rebalance sizes."],
      steps: ["Push num to lo.", "Move lo.poll() to hi.", "If hi is bigger, move hi.poll() back to lo.", "Read median from heap tops."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["add", "lo (max)", "hi (min)", "median"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [1, 2, 3]).map(Number);
        const lo: number[] = [];
        const hi: number[] = [];
        const sb = new StepBuilder();

        for (let i = 0; i < nums.length; i++) {
          const x = nums[i];
          lo.push(x); lo.sort((a, b) => b - a);
          hi.push(lo.shift()!); hi.sort((a, b) => a - b);
          if (lo.length < hi.length) {
            lo.push(hi.shift()!); lo.sort((a, b) => b - a);
          }
          const med = lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2;
          sb.add({
            operation: `addNum(${x}) → median ${med}`,
            javaLines: [5, 6, 7],
            pythonLines: [6, 7, 8, 9],
            variables: { i, num: x, loSize: lo.length, hiSize: hi.length, median: med },
            pointers: { i },
            dataStructures: {
              heap: [...lo],
              heapTitle: "lo (Max-Heap)",
              queue: [...hi],
              queueTitle: "hi (Min-Heap)",
            },
            explanation: `Added ${x}. Balanced: lo=${JSON.stringify(lo)}, hi=${JSON.stringify(hi)} → median = ${med}.`,
            isIterationBoundary: true,
            dryRun: { add: x, "lo (max)": JSON.stringify(lo), "hi (min)": JSON.stringify(hi), median: med },
          });
        }

        const result = lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2;
        sb.add({
          operation: `findMedian() = ${result}`,
          javaLines: [10],
          pythonLines: [11],
          variables: { result },
          dataStructures: { heap: [...lo], heapTitle: "lo (Max-Heap)", queue: [...hi], queueTitle: "hi (Min-Heap)" },
          explanation: `Final median is ${result}.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
