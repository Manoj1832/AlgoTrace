import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        List<List<Integer>> res = new ArrayList<>();
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        for (int i = 0; i < Math.min(nums1.length, k); i++) {
            pq.offer(new int[] { nums1[i] + nums2[0], i, 0 });
        }
        while (k-- > 0 && !pq.isEmpty()) {
            int[] cur = pq.poll();
            int i = cur[1], j = cur[2];
            res.add(List.of(nums1[i], nums2[j]));
            if (j + 1 < nums2.length) pq.offer(new int[] { nums1[i] + nums2[j + 1], i, j + 1 });
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def kSmallestPairs(self, nums1: list[int], nums2: list[int], k: int) -> list[list[int]]:
        pq = [(nums1[i] + nums2[0], i, 0) for i in range(min(len(nums1), k))]
        heapq.heapify(pq)
        res: list[list[int]] = []
        while k > 0 and pq:
            _, i, j = heapq.heappop(pq)
            res.append([nums1[i], nums2[j]])
            if j + 1 < len(nums2):
                heapq.heappush(pq, (nums1[i] + nums2[j + 1], i, j + 1))
            k -= 1
        return res`;

export const kSmallestPairsProblem: ProblemDefinition = {
  id: 373,
  slug: "find-k-pairs-with-smallest-sums",
  title: "Find K Pairs with Smallest Sums",
  difficulty: "Medium",
  category: "heap",
  pattern: "Min-Heap Frontier Expansion",
  visualizer: "heap",
  leetcodeUrl: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0373.Find%20K%20Pairs%20with%20Smallest%20Sums" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/373/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-k-pairs-with-smallest-sums" },
  ],
  explanation: {
    problem: "Given two sorted arrays nums1 and nums2, return the k pairs (u, v) with the smallest sums.",
    intuition: ["Seed a min-heap with (nums1[i] + nums2[0], i, 0) for the first min(n, k) rows.", "Pop the smallest pair (i, j) and emit [nums1[i], nums2[j]].", "Push its next neighbor in the same row: (i, j + 1)."],
    whyItWorks: "Both arrays are sorted, so this merges min(n, k) sorted lists of pair sums.",
    commonMistake: ["Pushing both (i+1, j) and (i, j+1) without a visited set emits duplicate pairs."],
    edgeCases: ["k larger than total possible pairs m * n"],
    followUps: [{ question: "Time complexity?", answer: "O(k log min(m, k))." }],
    hints: ["Think of each i as a sorted list paired with nums2[0], nums2[1], ..."],
  },
  inputFields: [
    { key: "nums1", label: "nums1 (sorted)", type: "number-array", placeholder: "1, 7, 11" },
    { key: "nums2", label: "nums2 (sorted)", type: "number-array", placeholder: "2, 4, 6" },
    { key: "k", label: "k", type: "number", placeholder: "3" },
  ],
  validateInput: (input) => (Array.isArray(input.nums1) && Array.isArray(input.nums2) && Number(input.k) > 0 ? null : "Provide two arrays and k > 0."),
  examples: [
    { name: "Top 3", inputLabel: "[1,7,11], [2,4,6], k=3", input: { nums1: [1, 7, 11], nums2: [2, 4, 6], k: 3 }, expectedOutput: [[1, 2], [1, 4], [1, 6]] },
    { name: "Duplicates", inputLabel: "[1,1,2], [1,2,3], k=2", input: { nums1: [1, 1, 2], nums2: [1, 2, 3], k: 2 }, expectedOutput: [[1, 1], [1, 1]] },
  ],
  approaches: [
    {
      id: "min-heap",
      name: "Min-Heap Frontier",
      isOptimal: true,
      timeComplexity: "O(k log min(m, k))",
      spaceComplexity: "O(min(m, k))",
      intuition: ["Merge sorted pair-sum rows using a min-heap."],
      steps: ["Seed (nums1[i]+nums2[0], i, 0).", "Pop smallest pair, emit it.", "Push (i, j+1) if in bounds."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pop", "pair", "sum", "push"],
      simulate: (input) => {
        const a = (Array.isArray(input.nums1) ? input.nums1 : [1, 7, 11]).map(Number);
        const b = (Array.isArray(input.nums2) ? input.nums2 : [2, 4, 6]).map(Number);
        let k = Number(input.k ?? 3);
        const pq: [number, number, number][] = [];
        for (let i = 0; i < Math.min(a.length, k); i++) pq.push([a[i] + b[0], i, 0]);
        pq.sort((x, y) => x[0] - y[0]);
        const res: number[][] = [];
        const sb = new StepBuilder();

        while (k-- > 0 && pq.length > 0) {
          const [sum, i, j] = pq.shift()!;
          res.push([a[i], b[j]]);
          let pushed = "-";
          if (j + 1 < b.length) {
            pq.push([a[i] + b[j + 1], i, j + 1]);
            pq.sort((x, y) => x[0] - y[0]);
            pushed = `(${a[i]},${b[j + 1]})`;
          }
          sb.add({
            operation: `Pop [${a[i]}, ${b[j]}] (sum=${sum})`,
            javaLines: [9, 11, 12],
            pythonLines: [7, 8, 10],
            variables: { i, j, sum, remaining: k },
            pointers: { i, j },
            dataStructures: { heap: pq.map((x) => `${x[0]}:[${a[x[1]]},${b[x[2]]}]`), heapTitle: "Min-Heap Frontier", ans: res.map((p) => `[${p[0]},${p[1]}]`) },
            explanation: `Emit smallest pair [${a[i]}, ${b[j]}] (sum ${sum}). Next pushed: ${pushed}.`,
            isIterationBoundary: true,
            dryRun: { pop: `(${i},${j})`, pair: `[${a[i]},${b[j]}]`, sum, push: pushed },
          });
        }

        sb.add({
          operation: "Return pairs",
          javaLines: [14],
          pythonLines: [12],
          variables: { result: res },
          dataStructures: { heap: pq.map((x) => `${x[0]}:[${a[x[1]]},${b[x[2]]}]`), heapTitle: "Min-Heap Frontier", ans: res.map((p) => `[${p[0]},${p[1]}]`) },
          explanation: `Found ${res.length} smallest pair(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
