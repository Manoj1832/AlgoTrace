import type { ProblemDefinition } from "@/engine/types";
import {listTrace,listValidation} from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        ListNode dummy = new ListNode(0, head), prev = dummy;
        for (int i = 1; i < left; i++) prev = prev.next;
        ListNode cur = prev.next;
        for (int i = 0; i < right - left; i++) {
            ListNode nxt = cur.next;
            cur.next = nxt.next;
            nxt.next = prev.next;
            prev.next = nxt;
        }
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def reverseBetween(self, head: Optional[ListNode], left: int, right: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        prev = dummy
        for _ in range(left - 1): prev = prev.next
        cur = prev.next
        for _ in range(right - left):
            nxt = cur.next
            cur.next = nxt.next
            nxt.next = prev.next
            prev.next = nxt
        return dummy.next`;

export const reverseLinkedListIIProblem: ProblemDefinition = {
  id: 92,
  slug: "reverse-linked-list-ii",
  title: "Reverse Linked List II",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Dummy Head Sublist Reversal",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/reverse-linked-list-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0092.Reverse%20Linked%20List%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/92/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/reverse-linked-list-ii" },
  ],
  explanation: {
    problem: "Reverse the nodes of a singly linked list from 1-indexed position left to right in one pass.",
    intuition: ["Use a dummy node before head so reversing from position 1 needs no special case.", "Move prev to node (left - 1); cur stays at the original left node.", "Repeatedly splice cur.next right after prev (head-insertion) right - left times."],
    whyItWorks: "Moving each following node immediately after prev reverses the [left..right] window in place.",
    commonMistake: ["Forgetting dummy node crashes or loses head when left == 1."],
    edgeCases: ["left == right → unchanged", "Reversing entire list (left = 1, right = n)"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(1) extra space." }],
    hints: ["Keep prev right before left, and splice cur.next to prev.next."],
  },
  inputFields: [
    { key: "values", label: "values", type: "number-array", placeholder: "1, 2, 3, 4, 5" },
    { key: "left", label: "left (1-indexed)", type: "number", placeholder: "2" },
    { key: "right", label: "right (1-indexed)", type: "number", placeholder: "4" },
  ],
  validateInput: listValidation(92),
  examples: [
    { name: "[2..4]", inputLabel: "[1,2,3,4,5], left=2, right=4", input: { values: [1, 2, 3, 4, 5], left: 2, right: 4 }, expectedOutput: [1, 4, 3, 2, 5] },
    { name: "Single", inputLabel: "[5], left=1, right=1", input: { values: [5], left: 1, right: 1 }, expectedOutput: [5] },
  ],
  approaches: [
    {
      id: "head-insertion",
      name: "Head-Insertion Splice",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Repeatedly splice cur.next immediately after prev."],
      steps: ["Advance prev to left - 1.", "For k = 0..right-left-1: move cur.next right after prev.", "Return dummy.next."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(92),
    },
  ],
};
