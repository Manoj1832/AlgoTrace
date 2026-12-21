import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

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
  validateInput: (input) => (Array.isArray(input.values) && Number(input.k) >= 0 ? null : "Provide list values and k >= 0."),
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
      dryRunColumns: ["len", "k%len", "cut"],
      simulate: (input) => {
        const vals = (Array.isArray(input.values) ? input.values : [1, 2, 3, 4, 5]).map(Number);
        const rawK = Number(input.k ?? 2);
        const len = vals.length;
        const k = len > 0 ? rawK % len : 0;
        const cut = len - k;
        const sb = new StepBuilder();

        if (len <= 1 || k === 0) {
          sb.add({ operation: "No rotation needed", javaLines: [3, 8], pythonLines: [3, 7], variables: { len, k, result: vals }, dataStructures: { nodes: vals }, explanation: "List unchanged.", output: vals, isOutputStep: true });
          return sb.build();
        }

        sb.add({
          operation: `Measure len=${len}, k%len=${k}`,
          javaLines: [4, 5, 7],
          pythonLines: [4, 5, 6],
          variables: { len, rawK, k },
          pointers: { tail: len - 1 },
          dataStructures: { nodes: [...vals], listTitle: "Locate Tail" },
          highlights: [{ target: "node", key: len - 1, color: "blue", label: "tail" }],
          explanation: `Length is ${len}; effective right shift is ${rawK} % ${len} = ${k}.`,
          dryRun: { len, "k%len": k, cut: "-" },
        });

        sb.add({
          operation: "Link tail.next = head (ring)",
          javaLines: [9],
          pythonLines: [8],
          variables: { len, k, cut },
          pointers: { head: 0, tail: len - 1 },
          dataStructures: { nodes: [...vals], cyclePos: 0, listTitle: "Temporary Ring" },
          highlights: [{ target: "node", key: len - 1, color: "orange", label: "→head" }],
          explanation: `Connected tail (${vals[len - 1]}) back to head (${vals[0]}) to form a cycle.`,
          dryRun: { len, "k%len": k, cut },
        });

        sb.add({
          operation: `Cut before index ${cut}`,
          javaLines: [10, 11],
          pythonLines: [9, 10],
          variables: { len, k, cut, newHeadVal: vals[cut] },
          pointers: { newTail: cut - 1, newHead: cut },
          dataStructures: { nodes: [...vals], cyclePos: 0, listTitle: "Find Cut Point" },
          highlights: [{ target: "node", key: cut - 1, color: "red", label: "break" }, { target: "node", key: cut, color: "green", label: "newHead" }],
          explanation: `Walk ${cut} step(s): break after index ${cut - 1} (${vals[cut - 1]}).`,
          isIterationBoundary: true,
          dryRun: { len, "k%len": k, cut },
        });

        const rotated = [...vals.slice(cut), ...vals.slice(0, cut)];
        sb.add({
          operation: "Return rotated list",
          javaLines: [12, 13],
          pythonLines: [11, 12],
          variables: { result: rotated },
          dataStructures: { nodes: rotated, listTitle: "Rotated List" },
          explanation: `Rotated right by ${k}: [${rotated.join(" → ")}].`,
          output: rotated,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
