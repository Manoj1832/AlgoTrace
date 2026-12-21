import type { ProblemDefinition } from "@/engine/types";
import { listTrace, listValidation } from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<Entry> pq = new PriorityQueue<>(Comparator.comparingInt((Entry e) -> e.node.val).thenComparingInt(e -> e.i));
        for (int i = 0; i < lists.length; i++) if (lists[i] != null) pq.offer(new Entry(lists[i], i));
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!pq.isEmpty()) {
            Entry e = pq.poll(); ListNode cur = e.node;
            tail.next = cur;
            tail = cur;
            if (cur.next != null) pq.offer(new Entry(cur.next, e.i));
        }
        return dummy.next;
    }
    private record Entry(ListNode node, int i) {}
}`;

const PYTHON = `class Solution:
    def mergeKLists(self, lists: list[Optional[ListNode]]) -> Optional[ListNode]:
        pq = []
        for i, n in enumerate(lists):
            if n: heapq.heappush(pq, (n.val, i, n))
        dummy = tail = ListNode(0)
        while pq:
            _, i, cur = heapq.heappop(pq)
            tail.next = cur; tail = cur
            if cur.next:
                heapq.heappush(pq, (cur.next.val, i, cur.next))
        return dummy.next`;

export const mergeKListsProblem: ProblemDefinition = {
  id: 23,
  slug: "merge-k-sorted-lists",
  title: "Merge k Sorted Lists",
  difficulty: "Hard",
  category: "divide-and-conquer",
  pattern: "Min-Heap K-Way Merge",
  visualizer: "heap",
  leetcodeUrl: "https://leetcode.com/problems/merge-k-sorted-lists/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/merge-k-sorted-lists/" },
    {
      label: "doocs/leetcode",
      url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0023.Merge%20k%20Sorted%20Lists",
    },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/23/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/merge-k-sorted-linked-lists" },
  ],
  explanation: {
    problem: "Merge k sorted linked lists into a single sorted linked list.",
    intuition: [
      "Push the head of each non-empty list into a min-heap.",
      "Repeatedly pop the smallest node, append it to result, and push its next node.",
      "Takes O(N log k) total time where N is the total number of nodes.",
    ],
    whyItWorks: "The heap always exposes the global minimum among all remaining list heads.",
    commonMistake: [
      "In Python, forgetting a tie-breaker index i in heapq tuples crashes when two ListNodes share the same value.",
    ],
    edgeCases: ["Empty list array → []", "Some lists null/empty"],
    followUps: [
      {
        question: "Alternative without a heap?",
        answer:
          "Pairwise divide-and-conquer merging gives the same O(N log k) time with O(1) extra space iteratively.",
      },
    ],
    hints: ["Keep the smallest unmerged head from each list in a min-heap."],
  },
  inputFields: [
    { key: "lists", label: "lists (JSON 2D)", type: "json-matrix", placeholder: "[[1,4,5],[1,3,4],[2,6]]" },
  ],
  validateInput: listValidation(23),
  examples: [
    {
      name: "3 Lists",
      inputLabel: "[[1,4,5],[1,3,4],[2,6]]",
      input: {
        lists: [
          [1, 4, 5],
          [1, 3, 4],
          [2, 6],
        ],
      },
      expectedOutput: [1, 1, 2, 3, 4, 4, 5, 6],
    },
    { name: "Empty", inputLabel: "[]", input: { lists: [] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "min-heap-k",
      name: "Min-Heap K-Way",
      isOptimal: true,
      timeComplexity: "O(N log k)",
      spaceComplexity: "O(k)",
      intuition: ["Track all active list heads in a size-k min-heap."],
      steps: [
        "Push head of each non-empty list.",
        "Pop smallest, append to merged output.",
        "Push popped node's next if present.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(23),
    },
  ],
};
