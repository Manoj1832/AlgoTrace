import type { ProblemDefinition } from "@/engine/types";
import {listTrace,listValidation} from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k == 0) return head;
        int len = 1;
        ListNode tail = head;
        while (tail.next != null) { tail = tail.next; len++; }
        k %= len;
        if (k == 0) return head;
        tail.next = head;
        for (int i = 0; i < len - k; i++) tail = tail.next;
        ListNode newHead = tail.next;
        tail.next = null;
        return newHead;
    }
}`;

const PYTHON = `class Solution:
    def rotateRight(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        if not head or not head.next or k == 0: return head
        length, tail = 1, head
        while tail.next: tail, length = tail.next, length + 1
        k %= length
        if k == 0: return head
        tail.next = head
        for _ in range(length - k): tail = tail.next
        new_head = tail.next
        tail.next = None
        return new_head`;

export const rotateListProblem: ProblemDefinition = {
  id: 61,
  slug: "rotate-list",
  title: "Rotate List",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Temporary Cycle Cut",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/rotate-list/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/rotate-list/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0061.Rotate%20List" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/61/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/rotate-list" },
  ],
  explanation: {
    problem: "Rotate a linked list to the right by k places.",
    intuition: ["Find list length and tail node.", "Normalize k %= length; if 0 return head.", "Form a temporary ring (tail.next = head), walk length - k steps, and break the ring."],
    whyItWorks: "Connecting tail to head turns rotation into picking a new cut point.",
    commonMistake: ["Forgetting k %= length wastes time when k is much larger than length."],
    edgeCases: ["k = 0 or multiple of length → unchanged"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(1) space." }],
    hints: ["Close the list into a ring, advance len - k % len, and break."],
  },
  inputFields: [
    { key: "values", label: "values", type: "number-array", placeholder: "1, 2, 3, 4, 5" },
    { key: "k", label: "k", type: "number", placeholder: "2" },
  ],
  validateInput: listValidation(61),
  examples: [
    { name: "k = 2", inputLabel: "[1,2,3,4,5], k=2", input: { values: [1, 2, 3, 4, 5], k: 2 }, expectedOutput: [4, 5, 1, 2, 3] },
    { name: "k = 4", inputLabel: "[0,1,2], k=4", input: { values: [0, 1, 2], k: 4 }, expectedOutput: [2, 0, 1] },
  ],
  approaches: [
    {
      id: "ring-cut",
      name: "Ring & Cut",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Link tail→head and cut after len - (k % len) nodes."],
      steps: ["Count length and locate tail.", "Normalize k %= len.", "Link tail.next = head.", "Walk len - k steps and break."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(61),
    },
  ],
};
