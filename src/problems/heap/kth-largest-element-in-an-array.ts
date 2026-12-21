import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int num : nums) {
            minHeap.offer(num);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        return minHeap.peek();
    }
}`;

const PYTHON = `import heapq

class Solution:
    def findKthLargest(self, nums: list[int], k: int) -> int:
        min_heap: list[int] = []
        for num in nums:
            heapq.heappush(min_heap, num)
            if len(min_heap) > k:
                heapq.heappop(min_heap)
        return min_heap[0]`;

export const kthLargestProblem: ProblemDefinition = {
  id: 215,
  slug: "kth-largest-element-in-an-array",
  title: "Kth Largest Element in an Array",
  difficulty: "Medium",
  category: "heap",
  pattern: "Size-K Min Heap (Sift-Up / Sift-Down)",
  visualizer: "heap",
  leetcodeUrl: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0215.Kth%20Largest%20Element%20in%20an%20Array" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/215/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/kth-largest-element-in-an-array" },
  ],
  explanation: {
    problem:
      "Given an integer array nums and an integer k, return the kth largest element in sorted order without fully sorting the array.",
    intuition: [
      "Keep a Min-Heap containing at most k elements.",
      "Every time you push a new element, sift it up to preserve the min-heap invariant.",
      "Whenever heap size exceeds k, pop the smallest root and sift down — leaving the k largest values.",
    ],
    whyItWorks:
      "Because every evicted value is strictly smaller than at least k remaining elements, it can never be the kth largest. At the end, the smallest of the top k values sits at heap[0].",
    commonMistake: [
      "Using a Max-Heap of size n wastes O(n) memory instead of O(k).",
      "Forgetting that popping the root requires swapping the last element to index 0 and sifting down.",
    ],
    edgeCases: [
      "k = 1 (returns global maximum)",
      "k = nums.length (returns global minimum)",
      "Duplicate values (e.g., [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4 → 4)",
    ],
    followUps: [
      {
        question: "What is the average O(n) alternative?",
        answer: "Quickselect (Hoare partition), though worst case is O(n²) without randomized pivots.",
      },
      {
        question: "How does heapify work internally on push and pop?",
        answer: "Push appends at end and sifts up vs parent (i-1)/2; pop moves last element to root and sifts down vs smaller child (2i+1, 2i+2).",
      },
    ],
    hints: [
      "Maintain a Min-Heap capped at size k.",
      "When size exceeds k, remove the root (the smallest of the k+1 items).",
    ],
  },
  inputFields: [
    { key: "nums", label: "nums", type: "number-array", placeholder: "[3, 2, 1, 5, 6, 4]" },
    { key: "k", label: "k (1-indexed largest)", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => {
    const nums = input.nums as number[];
    const k = Number(input.k);
    if (!Array.isArray(nums) || nums.length === 0) return "Enter at least 1 integer.";
    if (k < 1 || k > nums.length) return `k must be between 1 and ${nums.length}.`;
    if (nums.length > 14) return "Keep length <= 14 for readable heap tree.";
    return null;
  },
  examples: [
    { name: "k = 2", inputLabel: "nums=[3,2,1,5,6,4], k=2", input: { nums: [3, 2, 1, 5, 6, 4], k: 2 }, expectedOutput: 5 },
    { name: "Duplicates", inputLabel: "nums=[3,2,3,1,2,4,5,5,6], k=4", input: { nums: [3, 2, 3, 1, 2, 4, 5, 5, 6], k: 4 }, expectedOutput: 4 },
    { name: "k = 1 (Max)", inputLabel: "nums=[7,1,9,3], k=1", input: { nums: [7, 1, 9, 3], k: 1 }, expectedOutput: 9 },
  ],
  approaches: [
    {
      id: "min-heap",
      name: "Min-Heap (Size K)",
      isOptimal: true,
      timeComplexity: "O(n log k)",
      spaceComplexity: "O(k)",
      intuition: [
        "Insert each value and sift up to keep parent <= children.",
        "Evict root when size > k and sift down.",
        "Return heap[0] as the kth largest element.",
      ],
      steps: [
        "Create an empty Min-Heap.",
        "For each num in nums: append num and sift up.",
        "If heap size > k: swap root with last, pop last, and sift down.",
        "Return root (heap[0]).",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "val", "heap", "size"],
      simulate: (input) => {
        const nums = (input.nums as number[]) ?? [];
        const k = Number(input.k ?? 1);
        const sb = new StepBuilder();
        const heap: number[] = [];

        sb.add({
          operation: "Initialize Min-Heap",
          javaLines: [3],
          pythonLines: [5],
          variables: { k, size: 0, nums: nums.join(",") },
          dataStructures: { heap: [...heap], heapTitle: `Min-Heap (cap k=${k})` },
          explanation: `Create an empty Min-Heap capped at size k = ${k}.`,
          dryRun: { op: "init", val: "-", heap: "[]", size: 0 },
        });

        for (let idx = 0; idx < nums.length; idx++) {
          const val = nums[idx];
          heap.push(val);
          let cur = heap.length - 1;

          sb.add({
            operation: `Push ${val}`,
            javaLines: [5],
            pythonLines: [7],
            variables: { i: idx, num: val, k, size: heap.length },
            dataStructures: { heap: [...heap], heapTitle: `Min-Heap (cap k=${k})` },
            highlights: [{ target: "heap", key: cur, color: "blue", label: "push" }],
            explanation: `Append ${val} at index ${cur}. Now check heap property (sift-up).`,
            isIterationBoundary: true,
            dryRun: { op: "push", val, heap: JSON.stringify(heap), size: heap.length },
          });

          // Sift-up tracing
          while (cur > 0) {
            const p = Math.floor((cur - 1) / 2);
            const shouldSwap = heap[cur] < heap[p];
            sb.add({
              operation: shouldSwap ? "Sift-Up: Swap" : "Sift-Up: Heap Valid",
              javaLines: [5],
              pythonLines: [7],
              variables: { child: `heap[${cur}]=${heap[cur]}`, parent: `heap[${p}]=${heap[p]}`, k },
              dataStructures: { heap: [...heap], heapTitle: `Min-Heap (cap k=${k})` },
              highlights: [
                { target: "heap", key: p, color: shouldSwap ? "orange" : "green", label: "p" },
                { target: "heap", key: cur, color: shouldSwap ? "orange" : "blue", label: "c" },
              ],
              condition: `${heap[cur]} < ${heap[p]}`,
              conditionResult: shouldSwap,
              explanation: shouldSwap
                ? `${heap[cur]} < parent ${heap[p]}. Swap indices ${cur} and ${p}.`
                : `${heap[cur]} >= parent ${heap[p]}. Min-Heap property holds.`,
              dryRun: {
                op: shouldSwap ? `swap(${cur},${p})` : "sift-up ok",
                val: heap[cur],
                heap: JSON.stringify(heap),
                size: heap.length,
              },
            });
            if (!shouldSwap) break;
            const tmp = heap[cur];
            heap[cur] = heap[p];
            heap[p] = tmp;
            cur = p;
          }

          // Pop root if size > k
          if (heap.length > k) {
            const evicted = heap[0];
            const last = heap.pop()!;
            if (heap.length > 0) {
              heap[0] = last;
            }
            sb.add({
              operation: `Evict Min (${evicted})`,
              javaLines: [6, 7],
              pythonLines: [8, 9],
              variables: { evicted, movedToRoot: last, k, size: heap.length },
              dataStructures: { heap: [...heap], heapTitle: `Min-Heap (cap k=${k})` },
              highlights:
                heap.length > 0
                  ? [{ target: "heap", key: 0, color: "red", label: "pop" }]
                  : [],
              condition: `size > ${k}`,
              conditionResult: true,
              explanation: `Heap exceeded size ${k}. Evict smallest root ${evicted}, move ${last} to root.`,
              dryRun: { op: `pop ${evicted}`, val: last, heap: JSON.stringify(heap), size: heap.length },
            });

            // Sift-down tracing
            let i = 0;
            while (true) {
              const l = 2 * i + 1;
              const r = 2 * i + 2;
              let smallest = i;
              if (l < heap.length && heap[l] < heap[smallest]) smallest = l;
              if (r < heap.length && heap[r] < heap[smallest]) smallest = r;
              const swap = smallest !== i;

              if (l >= heap.length) break;

              sb.add({
                operation: swap ? "Sift-Down: Swap" : "Sift-Down: Heap Valid",
                javaLines: [7],
                pythonLines: [9],
                variables: { parent: `heap[${i}]=${heap[i]}`, smallest: `heap[${smallest}]=${heap[smallest]}`, k },
                dataStructures: { heap: [...heap], heapTitle: `Min-Heap (cap k=${k})` },
                highlights: [
                  { target: "heap", key: i, color: swap ? "orange" : "green", label: "p" },
                  { target: "heap", key: smallest, color: swap ? "yellow" : "blue", label: "min" },
                ],
                condition: swap ? `${heap[smallest]} < ${heap[i]}` : "children >= parent",
                conditionResult: swap,
                explanation: swap
                  ? `Smaller child ${heap[smallest]} < ${heap[i]}. Swap indices ${i} and ${smallest}.`
                  : `Heap property restored at index ${i}.`,
                dryRun: {
                  op: swap ? `swap(${i},${smallest})` : "sift-down ok",
                  val: heap[i],
                  heap: JSON.stringify(heap),
                  size: heap.length,
                },
              });
              if (!swap) break;
              const tmp = heap[i];
              heap[i] = heap[smallest];
              heap[smallest] = tmp;
              i = smallest;
            }
          }
        }

        const ans = heap[0];
        sb.add({
          operation: "Return Kth Largest",
          javaLines: [10],
          pythonLines: [10],
          variables: { k, result: ans },
          dataStructures: { heap: [...heap], heapTitle: `Min-Heap (top ${k})` },
          highlights: [{ target: "heap", key: 0, color: "green", label: "ans" }],
          explanation: `Root heap[0] = ${ans} is the ${k}th largest element.`,
          output: ans,
          isOutputStep: true,
          dryRun: { op: "return", val: ans, heap: JSON.stringify(heap), size: heap.length },
        });
        return sb.build();
      },
    },
  ],
};
