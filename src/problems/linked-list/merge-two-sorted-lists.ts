import type { ProblemDefinition } from "@/engine/types";
import {listTrace,listValidation} from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                tail.next = l1;
                l1 = l1.next;
            } else {
                tail.next = l2;
                l2 = l2.next;
            }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def mergeTwoLists(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode(0)
        while l1 and l2:
            if l1.val <= l2.val:
                tail.next = l1
                l1 = l1.next
            else:
                tail.next = l2
                l2 = l2.next
            tail = tail.next
        tail.next = l1 or l2
        return dummy.next`;

export const mergeTwoSortedListsProblem: ProblemDefinition = {
  id: 21,
  slug: "merge-two-sorted-lists",
  title: "Merge Two Sorted Lists",
  difficulty: "Easy",
  category: "linked-list",
  pattern: "Dummy Head Merge",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/merge-two-sorted-lists/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/merge-two-sorted-lists/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0021.Merge%20Two%20Sorted%20Lists" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/21/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/merge-two-sorted-linked-lists" },
  ],
  explanation: {
    problem:
      "Merge two sorted linked lists l1 and l2 into one sorted linked list by splicing their nodes together.",
    intuition: [
      "Use a dummy head node so the first splice needs no special case.",
      "Compare l1.val and l2.val; link the smaller node to tail.next and advance it.",
      "Attach whichever list still has nodes remaining.",
    ],
    whyItWorks:
      "Always attaching the smaller current head guarantees the merged chain stays sorted.",
    commonMistake: [
      "Forgetting to attach the leftover non-empty list tail after the while loop.",
    ],
    edgeCases: [
      "One or both lists empty",
      "Duplicate values across both lists",
    ],
    followUps: [
      {
        question: "How would you merge k sorted lists?",
        answer: "Use a min-heap or pairwise divide-and-conquer (LeetCode 23).",
      },
    ],
    hints: [
      "Maintain tail pointing to the last connected node in the merged list.",
      "After the loop, link tail.next to whichever pointer is not null.",
    ],
  },
  inputFields: [
    { key: "l1", label: "l1 (sorted)", type: "number-array", placeholder: "[1, 2, 4]" },
    { key: "l2", label: "l2 (sorted)", type: "number-array", placeholder: "[1, 3, 4]" },
  ],
  validateInput: listValidation(21),
  examples: [
    { name: "Normal Case", inputLabel: "l1=[1,2,4], l2=[1,3,4]", input: { l1: [1, 2, 4], l2: [1, 3, 4] }, expectedOutput: [1, 1, 2, 3, 4, 4] },
    { name: "One Empty", inputLabel: "l1=[], l2=[1,2]", input: { l1: [], l2: [1, 2] }, expectedOutput: [1, 2] },
    { name: "Both Empty", inputLabel: "l1=[], l2=[]", input: { l1: [], l2: [] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "dummy-merge",
      name: "Dummy Head Merge",
      isOptimal: true,
      timeComplexity: "O(m + n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Compare heads of l1 and l2.",
        "Connect the smaller node to tail.next and advance.",
      ],
      steps: [
        "Initialize dummy head and tail = dummy.",
        "While both l1 and l2 are non-null, link the smaller node.",
        "Attach remaining tail.",
        "Return dummy.next.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(21),
    },
  ],
};
