import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const CYCLE_JAVA = `class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }
}`;

const CYCLE_PYTHON = `class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = head
        fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow == fast:
                return True
        return False`;

export const linkedListCycleProblem: ProblemDefinition = {
  id: 141,
  slug: "linked-list-cycle",
  title: "Linked List Cycle",
  difficulty: "Easy",
  category: "linked-list",
  pattern: "Floyd's Fast & Slow Pointers",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/linked-list-cycle/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0141.Linked%20List%20Cycle" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/141/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/linked-list-cycle-detection" },
  ],
  explanation: {
    problem:
      "Given the head of a linked list, determine if the list contains a cycle. A cycle exists if some node can be reached again by continuously following next pointers.",
    intuition: [
      "Use two runners: slow moves 1 step, fast moves 2 steps.",
      "If there is no cycle, fast reaches null.",
      "If there is a cycle, fast gains 1 node per step inside the loop and must eventually catch slow.",
    ],
    whyItWorks:
      "Inside a cycle of length C, the distance between fast and slow decreases by 1 each iteration, guaranteeing a collision in at most C steps.",
    commonMistake: [
      "Forgetting to guard fast.next != null before accessing fast.next.next.",
      "Comparing node values instead of node references (slow == fast).",
    ],
    edgeCases: [
      "Empty list → return false",
      "Single node with no cycle → return false",
      "Self-loop (pos = 0 on single node) → return true",
    ],
    followUps: [
      {
        question: "How do you find the exact node where the cycle starts?",
        answer: "Reset one pointer to head and advance both 1 step at a time until they meet (LeetCode 142).",
      },
      {
        question: "Can you solve it with a HashSet instead?",
        answer: "Yes, in O(n) time and O(n) space, but Floyd's uses O(1) space.",
      },
    ],
    hints: [
      "Imagine two runners moving at speeds 1x and 2x on a track.",
      "Check both fast and fast.next before moving fast two steps.",
    ],
  },
  inputFields: [
    { key: "values", label: "Node values", type: "number-array", placeholder: "[3, 2, 0, -4]" },
    { key: "pos", label: "Cycle target index (-1 for no cycle)", type: "number", placeholder: "1" },
  ],
  validateInput: (input) => {
    const vals = input.values as number[];
    const pos = Number(input.pos);
    if (!Array.isArray(vals)) return "Enter valid node values.";
    if (vals.length > 10) return "Keep node count <= 10 for clarity.";
    if (pos < -1 || pos >= vals.length) return "pos must be -1 or a valid index in values.";
    return null;
  },
  examples: [
    { name: "Cycle to idx 1", inputLabel: "head = [3,2,0,-4], pos = 1", input: { values: [3, 2, 0, -4], pos: 1 }, expectedOutput: true },
    { name: "No Cycle", inputLabel: "head = [1,2,3,4], pos = -1", input: { values: [1, 2, 3, 4], pos: -1 }, expectedOutput: false },
    { name: "Self Loop", inputLabel: "head = [1], pos = 0", input: { values: [1], pos: 0 }, expectedOutput: true },
  ],
  approaches: [
    {
      id: "floyd",
      name: "Floyd's Cycle",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Advance slow by 1 and fast by 2 each iteration.",
        "If fast hits null, no cycle exists.",
        "If slow and fast land on the same node, a cycle exists.",
      ],
      steps: [
        "Initialize slow = head, fast = head.",
        "While fast != null and fast.next != null:",
        "Move slow = slow.next, fast = fast.next.next.",
        "If slow == fast, return true.",
        "If loop exits, return false.",
      ],
      javaCode: CYCLE_JAVA,
      pythonCode: CYCLE_PYTHON,
      dryRunColumns: ["step", "slow", "fast", "equal?"],
      simulate: (input) => {
        const vals = (input.values as number[]) ?? [];
        const pos = Number(input.pos ?? -1);
        const sb = new StepBuilder();

        const nextIdx = (idx: number): number => {
          if (idx < 0 || idx >= vals.length) return -1;
          if (idx === vals.length - 1) return pos;
          return idx + 1;
        };

        if (vals.length === 0) {
          sb.add({
            operation: "Empty List",
            javaLines: [12],
            pythonLines: [10],
            variables: { result: false },
            dataStructures: { nodes: vals, cyclePos: pos },
            explanation: "Head is null, so there is no cycle.",
            output: false,
            isOutputStep: true,
          });
          return sb.build();
        }

        let slow = 0;
        let fast = 0;
        sb.add({
          operation: "Initialize Pointers",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { slow: `idx ${slow}`, fast: `idx ${fast}` },
          pointers: { slow, fast },
          dataStructures: { nodes: vals, cyclePos: pos },
          highlights: [{ target: "node", key: 0, color: "purple" }],
          explanation: "Start both slow and fast pointers at head (index 0).",
          dryRun: { step: 0, slow: 0, fast: 0, "equal?": "-" },
        });

        let iter = 0;
        while (fast !== -1 && nextIdx(fast) !== -1 && iter < 40) {
          iter++;
          slow = nextIdx(slow);
          fast = nextIdx(nextIdx(fast));
          const met = slow === fast;
          sb.add({
            operation: met ? "Pointers Met!" : "Move Pointers",
            javaLines: met ? [8, 9] : [6, 7, 8],
            pythonLines: met ? [8, 9] : [6, 7, 8],
            variables: {
              iter,
              slow: slow === -1 ? "null" : `idx ${slow} (${vals[slow]})`,
              fast: fast === -1 ? "null" : `idx ${fast} (${vals[fast]})`,
            },
            pointers: {
              ...(slow !== -1 ? { slow } : {}),
              ...(fast !== -1 ? { fast } : {}),
            },
            dataStructures: { nodes: vals, cyclePos: pos },
            highlights: met
              ? [{ target: "node", key: slow, color: "green", label: "met" }]
              : [
                  ...(slow !== -1 ? [{ target: "node", key: slow, color: "blue" as const }] : []),
                  ...(fast !== -1 ? [{ target: "node", key: fast, color: "orange" as const }] : []),
                ],
            condition: "slow == fast",
            conditionResult: met,
            explanation: met
              ? `slow and fast met at index ${slow} (value ${vals[slow]}). Cycle detected!`
              : `slow moved to ${slow}, fast moved to ${fast === -1 ? "null" : fast}.`,
            output: met ? true : undefined,
            isIterationBoundary: true,
            isOutputStep: met,
            dryRun: {
              step: iter,
              slow: slow === -1 ? "null" : slow,
              fast: fast === -1 ? "null" : fast,
              "equal?": met ? "TRUE" : "FALSE",
            },
          });
          if (met) return sb.build();
        }

        sb.add({
          operation: "Reached End (null)",
          javaLines: [12],
          pythonLines: [10],
          variables: { fast: fast === -1 ? "null" : `idx ${fast}`, result: false },
          pointers: slow !== -1 ? { slow } : {},
          dataStructures: { nodes: vals, cyclePos: pos },
          explanation: "fast reached the end of the list. No cycle exists.",
          output: false,
          isOutputStep: true,
          dryRun: { step: iter + 1, slow, fast: "null", "equal?": "return false" },
        });
        return sb.build();
      },
    },
  ],
};
