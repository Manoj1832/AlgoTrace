import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        ListNode mid = slow.next;
        slow.next = null;
        return merge(sortList(head), sortList(mid));
    }
    private ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val < b.val) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next: return head
        slow, fast = head, head.next
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
        mid = slow.next
        slow.next = None
        return self._merge(self.sortList(head), self.sortList(mid))
    def _merge(self, a, b):
        dummy = tail = ListNode(0)
        while a and b:
            if a.val < b.val: tail.next, a = a, a.next
            else: tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next`;

export const sortListProblem: ProblemDefinition = {
  id: 148,
  slug: "sort-list",
  title: "Sort List",
  difficulty: "Medium",
  category: "divide-and-conquer",
  pattern: "Linked List Merge Sort",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/sort-list/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/sort-list/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0148.Sort%20List" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/148/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/sort-list" },
  ],
  explanation: {
    problem: "Sort a singly linked list in O(n log n) time using merge sort.",
    intuition: ["Find the middle node using slow/fast pointers (fast starts at head.next).", "Cut the list into two halves by setting slow.next = null.", "Recursively sort both halves and merge them in O(n)."],
    whyItWorks: "Merge sort does not need random access and runs in guaranteed O(n log n) time on linked lists.",
    commonMistake: ["Starting fast at head causes infinite recursion on 2-node lists."],
    edgeCases: ["Empty list or single node returns immediately"],
    followUps: [{ question: "Achieve O(1) extra space?", answer: "Use iterative bottom-up merge sort with chunk sizes 1, 2, 4, 8..." }],
    hints: ["Split at middle with slow/fast pointers, sort both halves, and merge."],
  },
  inputFields: [{ key: "values", label: "values", type: "number-array", placeholder: "4, 2, 1, 3" }],
  validateInput: (input) => (Array.isArray(input.values) ? null : "Provide an array of values."),
  examples: [
    { name: "Standard", inputLabel: "[4,2,1,3]", input: { values: [4, 2, 1, 3] }, expectedOutput: [1, 2, 3, 4] },
    { name: "Negatives", inputLabel: "[-1,5,3,4,0]", input: { values: [-1, 5, 3, 4, 0] }, expectedOutput: [-1, 0, 3, 4, 5] },
  ],
  approaches: [
    {
      id: "merge-sort",
      name: "Top-Down Merge Sort",
      isOptimal: true,
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(log n)",
      intuition: ["Split list in half, sort recursively, merge sorted halves."],
      steps: ["Find mid with slow/fast.", "Sever slow.next = null.", "Merge sorted left and right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "left", "right", "merged"],
      simulate: (input) => {
        const vals = (Array.isArray(input.values) ? input.values : [4, 2, 1, 3]).map(Number);
        const sb = new StepBuilder();

        const mergeSort = (arr: number[]): number[] => {
          if (arr.length <= 1) return arr;
          const mid = Math.floor(arr.length / 2);
          const left = arr.slice(0, mid);
          const right = arr.slice(mid);
          sb.add({
            operation: `Split [${arr.join(",")}]`,
            javaLines: [9, 10],
            pythonLines: [7, 8],
            variables: { size: arr.length, mid },
            dataStructures: {
              nodes: arr,
              listTitle: "Split list",
              extraLists: [
                { title: "left", nodes: left },
                { title: "right", nodes: right },
              ],
            },
            explanation: `Split [${arr.join(", ")}] into left [${left.join(", ")}] and right [${right.join(", ")}].`,
            dryRun: { op: "split", left: JSON.stringify(left), right: JSON.stringify(right), merged: "-" },
          });
          const sl = mergeSort(left);
          const sr = mergeSort(right);
          const merged: number[] = [];
          let i = 0, j = 0;
          while (i < sl.length && j < sr.length) {
            if (sl[i] <= sr[j]) merged.push(sl[i++]);
            else merged.push(sr[j++]);
          }
          while (i < sl.length) merged.push(sl[i++]);
          while (j < sr.length) merged.push(sr[j++]);
          sb.add({
            operation: `Merge → [${merged.join(",")}]`,
            javaLines: [11],
            pythonLines: [9],
            variables: { size: merged.length },
            dataStructures: {
              nodes: merged,
              listTitle: "Merged",
              extraLists: [
                { title: "sorted left", nodes: sl },
                { title: "sorted right", nodes: sr },
              ],
            },
            explanation: `Merged [${sl.join(", ")}] and [${sr.join(", ")}] → [${merged.join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { op: "merge", left: JSON.stringify(sl), right: JSON.stringify(sr), merged: JSON.stringify(merged) },
          });
          return merged;
        };

        const sorted = mergeSort(vals);
        sb.add({
          operation: "Return sorted list",
          javaLines: [11],
          pythonLines: [9],
          variables: { result: sorted },
          dataStructures: { nodes: sorted, listTitle: "Sorted Linked List" },
          explanation: `Sorted list: [${sorted.join(" → ")}].`,
          output: sorted,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
