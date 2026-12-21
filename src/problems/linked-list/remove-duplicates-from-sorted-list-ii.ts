import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public ListNode deleteDuplicates(ListNode head) {
        ListNode dummy = new ListNode(0, head), prev = dummy;
        while (head != null) {
            if (head.next != null && head.val == head.next.val) {
                while (head.next != null && head.val == head.next.val) head = head.next;
                prev.next = head.next;
            } else prev = prev.next;
            head = head.next;
        }
        return dummy.next;
    }
}`;

const PYTHON = `class Solution:
    def deleteDuplicates(self, head: Optional[ListNode]) -> Optional[ListNode]:
        dummy = prev = ListNode(0, head)
        while head:
            if head.next and head.val == head.next.val:
                while head.next and head.val == head.next.val:
                    head = head.next
                prev.next = head.next
            else:
                prev = prev.next
            head = head.next
        return dummy.next`;

export const removeDuplicatesListIIProblem: ProblemDefinition = {
  id: 82,
  slug: "remove-duplicates-from-sorted-list-ii",
  title: "Remove Duplicates from Sorted List II",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Dummy Skip Duplicate Runs",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0082.Remove%20Duplicates%20from%20Sorted%20List%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/82/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/remove-duplicates-from-sorted-list-ii" },
  ],
  explanation: {
    problem: "Delete ALL nodes that have duplicate numbers in a sorted linked list, leaving only distinct values.",
    intuition: ["Use a dummy node before head in case the leading nodes are duplicates.", "When head.val == head.next.val, skip the entire duplicate run.", "Wire prev.next = head.next to bypass every copy."],
    whyItWorks: "Keeping prev at the last confirmed distinct node cleanly splices out full duplicate runs.",
    commonMistake: ["Advancing prev after bypassing a duplicate run — keep prev fixed in case the next run is also duplicate."],
    edgeCases: ["Leading duplicates [1,1,1,2,3] → [2,3]"],
    followUps: [{ question: "Time and space?", answer: "O(n) single pass, O(1) space." }],
    hints: ["Skip all nodes sharing the duplicate value before linking prev.next."],
  },
  inputFields: [{ key: "values", label: "values (sorted)", type: "number-array", placeholder: "1, 2, 3, 3, 4, 4, 5" }],
  validateInput: (input) => (Array.isArray(input.values) ? null : "Provide sorted values."),
  examples: [
    { name: "Middle Dups", inputLabel: "[1,2,3,3,4,4,5]", input: { values: [1, 2, 3, 3, 4, 4, 5] }, expectedOutput: [1, 2, 5] },
    { name: "Leading Dups", inputLabel: "[1,1,1,2,3]", input: { values: [1, 1, 1, 2, 3] }, expectedOutput: [2, 3] },
  ],
  approaches: [
    {
      id: "skip-runs",
      name: "Bypass Duplicate Runs",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Keep prev anchored before duplicate runs and splice past them."],
      steps: ["Attach dummy before head.", "If duplicate run detected, advance head to its end and link prev.next = head.next.", "Else advance prev."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["val", "dup?", "kept"],
      simulate: (input) => {
        const vals = (Array.isArray(input.values) ? input.values : [1, 2, 3, 3, 4, 4, 5]).map(Number);
        const kept: number[] = [];
        const sb = new StepBuilder();
        let i = 0;

        while (i < vals.length) {
          let j = i;
          while (j + 1 < vals.length && vals[j + 1] === vals[i]) j++;
          const isDup = j > i;
          if (!isDup) kept.push(vals[i]);
          sb.add({
            operation: isDup ? `Skip all ${vals[i]}s` : `Keep ${vals[i]}`,
            javaLines: isDup ? [6, 7] : [8],
            pythonLines: isDup ? [6, 7, 8] : [10],
            variables: { val: vals[i], isDup, keptCount: kept.length },
            pointers: { cur: i },
            dataStructures: { nodes: [...vals], listTitle: "Input List", extraLists: [{ title: "Distinct Kept", nodes: [...kept] }] },
            highlights: Array.from({ length: j - i + 1 }, (_, k) => ({ target: "node" as const, key: i + k, color: isDup ? ("red" as const) : ("green" as const) })),
            explanation: isDup ? `Skipped duplicate run of ${vals[i]} (${j - i + 1} nodes).` : `${vals[i]} is unique — keep it.`,
            isIterationBoundary: true,
            dryRun: { val: vals[i], "dup?": isDup ? "YES" : "no", kept: JSON.stringify(kept) },
          });
          i = j + 1;
        }

        sb.add({
          operation: "Return distinct list",
          javaLines: [11],
          pythonLines: [12],
          variables: { result: kept },
          dataStructures: { nodes: [...kept], listTitle: "Distinct List" },
          explanation: `Result: [${kept.join(" → ")}].`,
          output: [...kept],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
