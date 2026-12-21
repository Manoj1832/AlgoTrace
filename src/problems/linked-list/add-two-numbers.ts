import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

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
  validateInput: (input) => {
    const a = input.l1 as number[];
    const b = input.l2 as number[];
    if (!Array.isArray(a) || !Array.isArray(b)) return "Enter valid digit arrays.";
    if (a.length > 8 || b.length > 8) return "Keep list lengths <= 8.";
    return null;
  },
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
      dryRunColumns: ["l1", "l2", "carryIn", "sum", "digit", "carryOut"],
      simulate: (input) => {
        const l1 = (input.l1 as number[]) ?? [];
        const l2 = (input.l2 as number[]) ?? [];
        const sb = new StepBuilder();
        const res: number[] = [];
        let i = 0;
        let j = 0;
        let carry = 0;

        sb.add({
          operation: "Initialize Dummy & Carry",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { carry: 0 },
          pointers: { ...(l1.length > 0 ? { l1: 0 } : {}) },
          dataStructures: {
            nodes: l1,
            listTitle: "List l1",
            extraLists: [
              { title: "List l2", nodes: l2, pointers: l2.length > 0 ? { l2: 0 } : {} },
              { title: "Result List (dummy.next)", nodes: [] },
            ],
            ans: [],
            cyclePos: -1,
          },
          explanation: "Initialize dummy head, carry = 0, and empty result list.",
          dryRun: { l1: "-", l2: "-", carryIn: 0, sum: "-", digit: "-", carryOut: 0 },
        });

        while (i < l1.length || j < l2.length || carry !== 0) {
          const v1 = i < l1.length ? l1[i] : 0;
          const v2 = j < l2.length ? l2[j] : 0;
          const carryIn = carry;
          const sum = carryIn + v1 + v2;
          const digit = sum % 10;
          carry = Math.floor(sum / 10);
          res.push(digit);

          sb.add({
            operation: `Add ${v1} + ${v2} + carry(${carryIn}) = ${sum}`,
            javaLines: [6, 7, 8, 9, 10],
            pythonLines: [6, 7, 8, 9, 10, 11],
            variables: { v1, v2, carryIn, sum, digit, carry },
            pointers: { ...(i < l1.length ? { l1: i } : {}) },
            dataStructures: {
              nodes: l1,
              listTitle: "List l1",
              extraLists: [
                { title: "List l2", nodes: l2, pointers: j < l2.length ? { l2: j } : {} },
                { title: "Result List (connected)", nodes: [...res], pointers: { cur: res.length - 1 } },
              ],
              ans: [...res],
              cyclePos: -1,
            },
            highlights: i < l1.length ? [{ target: "node", key: i, color: "blue", label: String(v1) }] : [],
            condition: `${carryIn} + ${v1} + ${v2} = ${sum}`,
            conditionResult: true,
            explanation: `Append node ${digit} (${sum} % 10) to result list; next carry = ${carry}.`,
            isIterationBoundary: true,
            dryRun: {
              l1: i < l1.length ? v1 : "null",
              l2: j < l2.length ? v2 : "null",
              carryIn,
              sum,
              digit,
              carryOut: carry,
            },
          });
          i++;
          j++;
        }

        sb.add({
          operation: "Return dummy.next",
          javaLines: [13],
          pythonLines: [14],
          variables: { result: [...res] },
          dataStructures: {
            nodes: l1,
            listTitle: "List l1",
            extraLists: [
              { title: "List l2", nodes: l2 },
              { title: "Result List (final)", nodes: [...res] },
            ],
            ans: [...res],
            cyclePos: -1,
          },
          explanation: `Finished! Sum linked list is [${res.join(" → ")}].`,
          output: [...res],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
