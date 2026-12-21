import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int findMaximizedCapital(int k, int w, int[] profits, int[] capital) {
        int n = profits.length;
        int[][] projects = new int[n][2];
        for (int i = 0; i < n; i++) projects[i] = new int[] { capital[i], profits[i] };
        Arrays.sort(projects, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
        int idx = 0;
        for (int i = 0; i < k; i++) {
            while (idx < n && projects[idx][0] <= w) maxHeap.offer(projects[idx++][1]);
            if (maxHeap.isEmpty()) break;
            w += maxHeap.poll();
        }
        return w;
    }
}`;

const PYTHON = `class Solution:
    def findMaximizedCapital(self, k: int, w: int, profits: list[int], capital: list[int]) -> int:
        projects = sorted(zip(capital, profits))
        heap: list[int] = []
        idx = 0
        for _ in range(k):
            while idx < len(projects) and projects[idx][0] <= w:
                heapq.heappush(heap, -projects[idx][1])
                idx += 1
            if not heap:
                break
            w -= heapq.heappop(heap)
        return w`;

export const ipoProblem: ProblemDefinition = {
  id: 502,
  slug: "ipo",
  title: "IPO",
  difficulty: "Hard",
  category: "heap",
  pattern: "Sort Capital + Profit Max-Heap",
  visualizer: "heap",
  leetcodeUrl: "https://leetcode.com/problems/ipo/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/ipo/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0500-0599/0502.IPO" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/502/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/ipo" },
  ],
  explanation: {
    problem: "Select at most k distinct projects to maximize final capital starting from w, where each project requires minimum capital[i] and yields profits[i].",
    intuition: ["Sort projects by required capital ascending.", "Push all currently affordable projects' profits into a max-heap.", "Greedily pick the highest-profit affordable project up to k times."],
    whyItWorks: "Choosing the maximum profit among unlocked projects maximizes capital w and unlocks strictly more future projects.",
    commonMistake: ["Picking by lowest capital instead of highest profit among affordable projects."],
    edgeCases: ["No affordable project initially → return w unchanged"],
    followUps: [{ question: "Why does Python negate profits?", answer: "Python's heapq is a min-heap, so negating values simulates a max-heap." }],
    hints: ["Unlock all projects with capital <= w into a max-heap of profits."],
  },
  inputFields: [
    { key: "k", label: "k", type: "number", placeholder: "2" },
    { key: "w", label: "w (initial capital)", type: "number", placeholder: "0" },
    { key: "profits", label: "profits", type: "number-array", placeholder: "1, 2, 3" },
    { key: "capital", label: "capital", type: "number-array", placeholder: "0, 1, 1" },
  ],
  validateInput: (input) => (Array.isArray(input.profits) && Array.isArray(input.capital) ? null : "Provide profits and capital arrays."),
  examples: [
    { name: "Standard", inputLabel: "k=2, w=0, profits=[1,2,3], cap=[0,1,1]", input: { k: 2, w: 0, profits: [1, 2, 3], capital: [0, 1, 1] }, expectedOutput: 4 },
    { name: "Pick All 3", inputLabel: "k=3, w=0, profits=[1,2,3], cap=[0,1,2]", input: { k: 3, w: 0, profits: [1, 2, 3], capital: [0, 1, 2] }, expectedOutput: 6 },
  ],
  approaches: [
    {
      id: "greedy-max-heap",
      name: "Sort + Max-Heap",
      isOptimal: true,
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(n)",
      intuition: ["Unlock affordable profits and greedily pop the largest."],
      steps: ["Sort projects by capital.", "Repeat k times: push affordable profits.", "If heap empty, break; else add max profit to w."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["step", "w", "picked", "heapSize"],
      simulate: (input) => {
        const k = Number(input.k ?? 2);
        let w = Number(input.w ?? 0);
        const profits = (Array.isArray(input.profits) ? input.profits : [1, 2, 3]).map(Number);
        const capital = (Array.isArray(input.capital) ? input.capital : [0, 1, 1]).map(Number);
        const projects = profits.map((p, i) => [capital[i] ?? 0, p] as [number, number]).sort((a, b) => a[0] - b[0]);
        const heap: number[] = [];
        const sb = new StepBuilder();
        let idx = 0;

        for (let step = 0; step < k; step++) {
          while (idx < projects.length && projects[idx][0] <= w) {
            heap.push(projects[idx][1]);
            heap.sort((a, b) => b - a);
            idx++;
          }
          if (heap.length === 0) break;
          const picked = heap.shift()!;
          w += picked;
          sb.add({
            operation: `Pick profit ${picked} → w=${w}`,
            javaLines: [10, 12],
            pythonLines: [7, 8, 12],
            variables: { step: step + 1, picked, w, heapSize: heap.length },
            dataStructures: { heap: [...heap], heapTitle: "Affordable Profits (Max-Heap)" },
            highlights: [],
            explanation: `Pop max affordable profit ${picked}. Capital becomes w = ${w}.`,
            isIterationBoundary: true,
            dryRun: { step: step + 1, w, picked, heapSize: heap.length },
          });
        }

        sb.add({
          operation: `Return w = ${w}`,
          javaLines: [14],
          pythonLines: [13],
          variables: { result: w },
          dataStructures: { heap: [...heap], heapTitle: "Final Heap" },
          explanation: `Maximized capital after up to ${k} project(s): ${w}.`,
          output: w,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
