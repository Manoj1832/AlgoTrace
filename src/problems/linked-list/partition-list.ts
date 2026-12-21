import type { ProblemDefinition } from "@/engine/types";
import {listTrace,listValidation} from "@/engine/lists";

const JAVA = `class Solution {
    public ListNode partition(ListNode head, int x) {
        ListNode sDummy = new ListNode(0), s = sDummy;
        ListNode gDummy = new ListNode(0), g = gDummy;
        for (ListNode cur = head; cur != null; cur = cur.next) {
            if (cur.val < x) { s.next = cur; s = s.next; }
            else { g.next = cur; g = g.next; }
        }
        g.next = null;
        s.next = gDummy.next;
        return sDummy.next;
    }
}`;

const PYTHON = `class Solution:
    def partition(self, head: Optional[ListNode], x: int) -> Optional[ListNode]:
        s_dummy = s = ListNode(0)
        g_dummy = g = ListNode(0)
        cur = head
        while cur:
            if cur.val < x: s.next = cur; s = s.next
            else: g.next = cur; g = g.next
            cur = cur.next
        g.next = None
        s.next = g_dummy.next
        return s_dummy.next`;

export const partitionListProblem: ProblemDefinition = {
  id: 86,
  slug: "partition-list",
  title: "Partition List",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Two-Lane Dummy Partition",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/partition-list/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/partition-list/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0086.Partition%20List" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/86/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/partition-list" },
  ],
  explanation: {
    problem: "Partition a linked list around value x so all nodes < x come before nodes >= x, preserving relative order.",
    intuition: ["Maintain two dummy-headed lists: less (< x) and greater (>= x).", "Append each node to the matching lane as you sweep once.", "Terminate greater.next = null and connect less.next = greaterHead."],
    whyItWorks: "Two stable queues naturally preserve original relative ordering inside both partitions.",
    commonMistake: ["Forgetting g.next = null leaves a stale pointer that creates a cycle in the merged list."],
    edgeCases: ["All nodes < x or all >= x"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(1) extra space (nodes are reused)." }],
    hints: ["Keep separate less and greater dummy lists, then join them."],
  },
  inputFields: [
    { key: "values", label: "values", type: "number-array", placeholder: "1, 4, 3, 2, 5, 2" },
    { key: "x", label: "pivot x", type: "number", placeholder: "3" },
  ],
  validateInput: listValidation(86),
  examples: [
    { name: "Pivot 3", inputLabel: "[1,4,3,2,5,2], x=3", input: { values: [1, 4, 3, 2, 5, 2], x: 3 }, expectedOutput: [1, 2, 2, 4, 3, 5] },
    { name: "Pivot 2", inputLabel: "[2,1], x=2", input: { values: [2, 1], x: 2 }, expectedOutput: [1, 2] },
  ],
  approaches: [
    {
      id: "two-lanes",
      name: "Less / Greater Lanes",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Split into two stable lanes and concatenate."],
      steps: ["Sweep original list appending to < x or >= x lane.", "Set greater.next = null.", "Concatenate less tail to greater head."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      ...listTrace(86),
    },
  ],
};
