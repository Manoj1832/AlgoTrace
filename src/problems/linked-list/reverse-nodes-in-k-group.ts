import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), groupPrev = dummy;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;
            ListNode groupNext = kth.next, prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) {
                ListNode nxt = cur.next;
                cur.next = prev; prev = cur; cur = nxt;
            }
            ListNode tmp = groupPrev.next;
            groupPrev.next = kth; groupPrev = tmp;
        }
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        dummy = group_prev = ListNode(0, head)
        while True:
            kth = group_prev
            for _ in range(k):
                kth = kth.next
                if not kth: return dummy.next
            group_next = kth.next
            prev, cur = group_next, group_prev.next
            while cur != group_next:
                nxt = cur.next
                cur.next = prev; prev, cur = cur, nxt
            tmp = group_prev.next
            group_prev.next = kth; group_prev = tmp`;

export const reverseKGroupProblem: ProblemDefinition = {
  id: 25,
  slug: "reverse-nodes-in-k-group",
  title: "Reverse Nodes in k-Group",
  difficulty: "Hard",
  category: "linked-list",
  pattern: "Bracket & Reverse k-Groups",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/reverse-nodes-in-k-group/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0025.Reverse%20Nodes%20in%20k-Group" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/25/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/reverse-nodes-in-k-group" },
  ],
  explanation: {
    problem: "Reverse nodes of a linked list k at a time; leave any remaining group smaller than k in original order.",
    intuition: ["Look ahead k nodes to ensure a full group exists before reversing.", "Reverse the group pointing its tail directly to groupNext.", "Reconnect groupPrev.next to the new group head (kth) and advance groupPrev."],
    whyItWorks: "Checking kth != null first avoids reversing and undoing a short trailing tail.",
    commonMistake: ["Reversing the final partial group when fewer than k nodes remain."],
    edgeCases: ["k = 1 → unchanged", "List length not divisible by k leaves tail untouched"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(1) extra space." }],
    hints: ["Check if k nodes exist before reversing each group."],
  },
  inputFields: [
    { key: "values", label: "values", type: "number-array", placeholder: "1, 2, 3, 4, 5" },
    { key: "k", label: "k", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => (Array.isArray(input.values) && Number(input.k) >= 1 ? null : "Provide list values and k >= 1."),
  examples: [
    { name: "k = 2", inputLabel: "[1,2,3,4,5], k=2", input: { values: [1, 2, 3, 4, 5], k: 2 }, expectedOutput: [2, 1, 4, 3, 5] },
    { name: "k = 3", inputLabel: "[1,2,3,4,5], k=3", input: { values: [1, 2, 3, 4, 5], k: 3 }, expectedOutput: [3, 2, 1, 4, 5] },
  ],
  approaches: [
    {
      id: "iterative-k",
      name: "Iterative k-Group",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Bracket each complete group of k nodes and reverse it in place."],
      steps: ["Advance kth by k steps; break if null.", "Reverse [groupPrev.next .. kth].", "Reconnect and move groupPrev."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["group", "slice", "list"],
      simulate: (input) => {
        const arr = (Array.isArray(input.values) ? input.values : [1, 2, 3, 4, 5]).map(Number);
        const k = Number(input.k ?? 2);
        const sb = new StepBuilder();

        for (let start = 0; start + k <= arr.length; start += k) {
          const rev = arr.slice(start, start + k).reverse();
          arr.splice(start, k, ...rev);
          sb.add({
            operation: `Reverse group [${start}..${start + k - 1}]`,
            javaLines: [9, 10, 11, 14],
            pythonLines: [11, 12, 13, 15],
            variables: { groupStart: start, k },
            pointers: { head: start, tail: start + k - 1 },
            dataStructures: { nodes: [...arr], listTitle: `Reversed Group` },
            highlights: rev.map((_, i) => ({ target: "node" as const, key: start + i, color: "orange" as const })),
            explanation: `Reversed group to [${rev.join(", ")}] → list is [${arr.join(" → ")}].`,
            isIterationBoundary: true,
            dryRun: { group: `${start}..${start + k - 1}`, slice: JSON.stringify(rev), list: JSON.stringify(arr) },
          });
        }

        sb.add({
          operation: "Return list",
          javaLines: [16],
          pythonLines: [8],
          variables: { result: [...arr] },
          dataStructures: { nodes: [...arr], listTitle: "Final List" },
          explanation: `All full groups of ${k} reversed: [${arr.join(" → ")}].`,
          output: [...arr],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
