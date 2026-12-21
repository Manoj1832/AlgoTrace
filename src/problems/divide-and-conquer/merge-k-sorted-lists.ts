import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode node : lists) if (node != null) pq.offer(node);
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!pq.isEmpty()) {
            ListNode cur = pq.poll();
            tail.next = cur;
            tail = cur;
            if (cur.next != null) pq.offer(cur.next);
        }
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def mergeKLists(self, lists: list[Optional[ListNode]]) -> Optional[ListNode]:
        pq = [(n.val, i, n) for i, n in enumerate(lists) if n]
        heapq.heapify(pq)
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
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0023.Merge%20k%20Sorted%20Lists" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/23/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/merge-k-sorted-linked-lists" },
  ],
  explanation: {
    problem: "Merge k sorted linked lists into a single sorted linked list.",
    intuition: ["Push the head of each non-empty list into a min-heap.", "Repeatedly pop the smallest node, append it to result, and push its next node.", "Takes O(N log k) total time where N is the total number of nodes."],
    whyItWorks: "The heap always exposes the global minimum among all remaining list heads.",
    commonMistake: ["In Python, forgetting a tie-breaker index i in heapq tuples crashes when two ListNodes share the same value."],
    edgeCases: ["Empty list array → []", "Some lists null/empty"],
    followUps: [{ question: "Alternative without a heap?", answer: "Pairwise divide-and-conquer merging gives the same O(N log k) time with O(1) extra space iteratively." }],
    hints: ["Keep the smallest unmerged head from each list in a min-heap."],
  },
  inputFields: [{ key: "lists", label: "lists (JSON 2D)", type: "string", placeholder: "[[1,4,5],[1,3,4],[2,6]]" }],
  validateInput: (input) => (Array.isArray(input.lists) ? null : "Provide an array of sorted lists."),
  examples: [
    { name: "3 Lists", inputLabel: "[[1,4,5],[1,3,4],[2,6]]", input: { lists: [[1, 4, 5], [1, 3, 4], [2, 6]] }, expectedOutput: [1, 1, 2, 3, 4, 4, 5, 6] },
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
      steps: ["Push head of each non-empty list.", "Pop smallest, append to merged output.", "Push popped node's next if present."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pop", "fromList", "mergedLen"],
      simulate: (input) => {
        const lists = (Array.isArray(input.lists) ? input.lists : [[1, 4, 5], [1, 3, 4], [2, 6]]) as number[][];
        const pq: { val: number; li: number; idx: number }[] = [];
        lists.forEach((lst, li) => {
          if (lst.length > 0) pq.push({ val: lst[0], li, idx: 0 });
        });
        pq.sort((a, b) => a.val - b.val);
        const merged: number[] = [];
        const sb = new StepBuilder();

        while (pq.length > 0) {
          const cur = pq.shift()!;
          merged.push(cur.val);
          if (cur.idx + 1 < lists[cur.li].length) {
            pq.push({ val: lists[cur.li][cur.idx + 1], li: cur.li, idx: cur.idx + 1 });
            pq.sort((a, b) => a.val - b.val);
          }
          sb.add({
            operation: `Pop ${cur.val} (L${cur.li})`,
            javaLines: [7, 8, 10],
            pythonLines: [7, 8, 10],
            variables: { val: cur.val, fromList: cur.li, mergedLen: merged.length },
            dataStructures: { heap: pq.map((x) => `${x.val}(L${x.li})`), heapTitle: "Min-Heap Heads", ans: [...merged] },
            explanation: `Popped smallest head ${cur.val} from list #${cur.li} and appended to output.`,
            isIterationBoundary: true,
            dryRun: { pop: cur.val, fromList: `L${cur.li}`, mergedLen: merged.length },
          });
        }

        sb.add({
          operation: "Return merged list",
          javaLines: [12],
          pythonLines: [11],
          variables: { result: merged },
          dataStructures: { heap: [], heapTitle: "Min-Heap Heads", ans: [...merged] },
          explanation: `Merged ${lists.length} sorted list(s) into [${merged.join(", ")}].`,
          output: merged,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
