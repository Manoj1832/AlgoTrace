import type { ProblemDefinition } from "@/engine/types";
import {listTrace,listValidation} from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
        for (int i = 0; i < n; i++) fast = fast.next;
        while (fast.next != null) { slow = slow.next; fast = fast.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = slow = fast = ListNode(0, head)
        for _ in range(n): fast = fast.next
        while fast.next: slow, fast = slow.next, fast.next
        slow.next = slow.next.next
        return dummy.next`;

export const removeNthFromEndProblem: ProblemDefinition = {
  id: 19,
  slug: "remove-nth-node-from-end-of-list",
  title: "Remove Nth Node From End of List",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Two-Pointer Fixed Gap",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0019.Remove%20Nth%20Node%20From%20End%20of%20List" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/19/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/remove-node-from-end-of-linked-list" },
  ],
  explanation: {
    problem: "Remove the nth node from the end of a singly linked list in one pass and return its head.",
    intuition: ["Place a dummy node before head to handle removing the first node cleanly.", "Advance fast pointer n steps ahead of slow.", "Move both together until fast reaches the last node; slow now sits right before the target."],
    whyItWorks: "Maintaining a fixed gap of n puts slow directly at the predecessor of the nth-from-end node.",
    commonMistake: ["Not using a dummy node causes null-pointer errors when removing the head."],
    edgeCases: ["Single node list with n=1 → []"],
    followUps: [{ question: "Time and space?", answer: "O(n) single pass, O(1) extra space." }],
    hints: ["Advance fast n steps ahead of slow, then step both together."],
  },
  inputFields: [
    { key: "values", label: "values", type: "number-array", placeholder: "1, 2, 3, 4, 5" },
    { key: "n", label: "n (from end)", type: "number", placeholder: "2" },
  ],
  validateInput: listValidation(19),
  examples: [
    { name: "Remove 2nd", inputLabel: "[1,2,3,4,5], n=2", input: { values: [1, 2, 3, 4, 5], n: 2 }, expectedOutput: [1, 2, 3, 5] },
    { name: "Remove Only", inputLabel: "[1], n=1", input: { values: [1], n: 1 }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "fast-slow-gap",
      name: "Fixed-Gap Two Pointers",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Keep fast n nodes ahead of slow."],
      steps: ["Advance fast n times.", "Slide slow and fast until fast.next == null.", "Bypass slow.next."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(19),
    },
  ],
};
