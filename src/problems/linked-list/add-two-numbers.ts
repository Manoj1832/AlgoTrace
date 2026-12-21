import type { ProblemDefinition } from "@/engine/types";
import {listTrace,listValidation} from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), cur = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) { sum += l1.val; l1 = l1.next; }
            if (l2 != null) { sum += l2.val; l2 = l2.next; }
            carry = sum / 10;
            cur.next = new ListNode(sum % 10);
            cur = cur.next;
        }
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = cur = ListNode(0)
        carry = 0
        while l1 or l2 or carry:
            total = carry
            if l1:
                total += l1.val; l1 = l1.next
            if l2:
                total += l2.val; l2 = l2.next
            carry, digit = divmod(total, 10)
            cur.next = ListNode(digit)
            cur = cur.next
        return dummy.next`;

export const addTwoNumbersProblem: ProblemDefinition = {
  id: 2,
  slug: "add-two-numbers",
  title: "Add Two Numbers",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Dummy Head + Carry",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/add-two-numbers/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/add-two-numbers/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0002.Add%20Two%20Numbers" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/2/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/add-two-numbers" },
  ],
  explanation: {
    problem:
      "Two non-negative integers are stored in reverse order in linked lists l1 and l2. Add them node by node and return the sum as a linked list.",
    intuition: [
      "Digits are already stored least-significant first, matching column addition.",
      "Add l1.val + l2.val + carry, write sum % 10, and carry sum / 10 forward.",
      "Continue while l1, l2, or carry remain non-zero.",
    ],
    whyItWorks:
      "A dummy head removes edge-case branching when creating the first output node.",
    commonMistake: [
      "Forgetting the final carry node (e.g., [5] + [5] → [0, 1]).",
    ],
    edgeCases: [
      "Different list lengths",
      "Final carry creates an extra node",
    ],
    followUps: [
      {
        question: "What if the digits were stored forward (most-significant first)?",
        answer: "Reverse both lists first or use two stacks (LeetCode 445).",
      },
    ],
    hints: [
      "Loop while l1 != null || l2 != null || carry != 0.",
      "Use dummy.next as the returned head.",
    ],
  },
  inputFields: [
    { key: "l1", label: "l1 (reversed digits)", type: "number-array", placeholder: "[2, 4, 3]" },
    { key: "l2", label: "l2 (reversed digits)", type: "number-array", placeholder: "[5, 6, 4]" },
  ],
  validateInput: listValidation(2),
  examples: [
    { name: "342 + 465", inputLabel: "l1=[2,4,3], l2=[5,6,4]", input: { l1: [2, 4, 3], l2: [5, 6, 4] }, expectedOutput: [7, 0, 8] },
    { name: "Final Carry", inputLabel: "l1=[9,9], l2=[1]", input: { l1: [9, 9], l2: [1] }, expectedOutput: [0, 0, 1] },
    { name: "Zeros", inputLabel: "l1=[0], l2=[0]", input: { l1: [0], l2: [0] }, expectedOutput: [0] },
  ],
  approaches: [
    {
      id: "carry",
      name: "Dummy Head + Carry",
      isOptimal: true,
      timeComplexity: "O(max(m, n))",
      spaceComplexity: "O(1) extra",
      intuition: [
        "Walk both lists together keeping carry.",
        "Append new node with (sum % 10) to result list.",
      ],
      steps: [
        "Create dummy head and carry = 0.",
        "While l1, l2, or carry remain:",
        "Sum carry + available node values.",
        "Update carry = sum / 10 and link new digit node.",
        "Return dummy.next.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(2),
    },
  ],
};
