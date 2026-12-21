import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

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
  validateInput: (input) => {
    const a = input.l1 as number[];
    const b = input.l2 as number[];
    if (!Array.isArray(a) || !Array.isArray(b)) return "Enter valid sorted arrays.";
    for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return "l1 must be sorted.";
    for (let i = 1; i < b.length; i++) if (b[i] < b[i - 1]) return "l2 must be sorted.";
    return null;
  },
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
      dryRunColumns: ["l1", "l2", "picked", "merged"],
      simulate: (input) => {
        const l1 = (input.l1 as number[]) ?? [];
        const l2 = (input.l2 as number[]) ?? [];
        const sb = new StepBuilder();
        const merged: number[] = [];
        let i = 0;
        let j = 0;

        sb.add({
          operation: "Initialize Dummy Head",
          javaLines: [3],
          pythonLines: [3],
          variables: { l1Idx: 0, l2Idx: 0 },
          pointers: l1.length > 0 ? { l1: 0 } : {},
          dataStructures: {
            nodes: l1,
            listTitle: "List l1",
            extraLists: [
              { title: "List l2", nodes: l2, pointers: l2.length > 0 ? { l2: 0 } : {} },
              { title: "Merged List (connected)", nodes: [] },
            ],
            ans: [],
            cyclePos: -1,
          },
          explanation: "Start with dummy head and empty merged list.",
          dryRun: { l1: l1[0] ?? "null", l2: l2[0] ?? "null", picked: "-", merged: "[]" },
        });

        while (i < l1.length && j < l2.length) {
          const take1 = l1[i] <= l2[j];
          const picked = take1 ? l1[i] : l2[j];
          merged.push(picked);
          sb.add({
            operation: take1 ? `Link l1 (${picked})` : `Link l2 (${picked})`,
            javaLines: take1 ? [5, 6, 7, 12] : [8, 9, 10, 12],
            pythonLines: take1 ? [5, 6, 7, 11] : [8, 9, 10, 11],
            variables: { "l1.val": l1[i], "l2.val": l2[j], picked },
            pointers: { l1: i },
            dataStructures: {
              nodes: l1,
              listTitle: "List l1",
              extraLists: [
                { title: "List l2", nodes: l2, pointers: { l2: j } },
                { title: "Merged List (connected)", nodes: [...merged], pointers: { tail: merged.length - 1 } },
              ],
              ans: [...merged],
              cyclePos: -1,
            },
            highlights: [{ target: "node", key: i, color: take1 ? "green" : "yellow", label: take1 ? "pick" : "cmp" }],
            condition: `${l1[i]} <= ${l2[j]}`,
            conditionResult: take1,
            explanation: take1
              ? `${l1[i]} <= ${l2[j]} → link l1 node (${picked}) to tail.next.`
              : `${l2[j]} < ${l1[i]} → link l2 node (${picked}) to tail.next.`,
            isIterationBoundary: true,
            dryRun: { l1: l1[i], l2: l2[j], picked, merged: JSON.stringify(merged) },
          });
          if (take1) i++;
          else j++;
        }

        if (i < l1.length || j < l2.length) {
          const rest = i < l1.length ? l1.slice(i) : l2.slice(j);
          merged.push(...rest);
          sb.add({
            operation: `Attach Remaining (${i < l1.length ? "l1" : "l2"})`,
            javaLines: [14],
            pythonLines: [12],
            variables: { attached: rest },
            dataStructures: {
              nodes: l1,
              listTitle: "List l1",
              extraLists: [
                { title: "List l2", nodes: l2 },
                { title: "Merged List (connected)", nodes: [...merged] },
              ],
              ans: [...merged],
              cyclePos: -1,
            },
            explanation: `Attach remaining tail [${rest.join(" → ")}] directly to tail.next.`,
            dryRun: { l1: i < l1.length ? l1[i] : "null", l2: j < l2.length ? l2[j] : "null", picked: "tail", merged: JSON.stringify(merged) },
          });
        }

        sb.add({
          operation: "Return Merged Head",
          javaLines: [15],
          pythonLines: [13],
          variables: { result: [...merged] },
          dataStructures: {
            nodes: l1,
            listTitle: "List l1",
            extraLists: [
              { title: "List l2", nodes: l2 },
              { title: "Merged List (final)", nodes: [...merged] },
            ],
            ans: [...merged],
            cyclePos: -1,
          },
          explanation: `Merged sorted list: [${merged.join(" → ")}].`,
          output: [...merged],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
