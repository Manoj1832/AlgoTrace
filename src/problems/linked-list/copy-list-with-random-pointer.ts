import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public Node copyRandomList(Node head) {
        if (head == null) return null;
        Map<Node, Node> map = new HashMap<>();
        for (Node cur = head; cur != null; cur = cur.next) map.put(cur, new Node(cur.val));
        for (Node cur = head; cur != null; cur = cur.next) {
            map.get(cur).next = map.get(cur.next);
            map.get(cur).random = map.get(cur.random);
        }
        return map.get(head);
    }
}`;

const PYTHON = `class Solution:
    def copyRandomList(self, head: Optional[Node]) -> Optional[Node]:
        if not head: return None
        copies = {None: None}
        cur = head
        while cur:
            copies[cur] = Node(cur.val); cur = cur.next
        cur = head
        while cur:
            copies[cur].next = copies[cur.next]
            copies[cur].random = copies[cur.random]
            cur = cur.next
        return copies[head]`;

export const copyRandomListProblem: ProblemDefinition = {
  id: 138,
  slug: "copy-list-with-random-pointer",
  title: "Copy List with Random Pointer",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "Two-Pass Identity Map",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/copy-list-with-random-pointer/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/copy-list-with-random-pointer/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0138.Copy%20List%20with%20Random%20Pointer" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/138/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/copy-linked-list-with-random-pointer" },
  ],
  explanation: {
    problem: "Return a deep copy of a linked list where each node also contains a random pointer to any node or null.",
    intuition: ["Pass 1: create one cloned node per original node and store original → copy in a HashMap.", "Pass 2: wire copy.next = map[cur.next] and copy.random = map[cur.random].", "Using object identity preserves structure even when node values repeat."],
    whyItWorks: "Creating all clones first guarantees every random pointer target already exists in Pass 2.",
    commonMistake: ["Mapping by node.val instead of node identity breaks when duplicate values exist."],
    edgeCases: ["Empty list → null", "Self-referencing random pointer"],
    followUps: [{ question: "O(1) extra space?", answer: "Interleave cloned nodes right after originals, wire randoms, then split lists." }],
    hints: ["First clone all nodes into old→new map, then wire next and random."],
  },
  inputFields: [{ key: "values", label: "node values", type: "number-array", placeholder: "7, 13, 11, 10, 1" }],
  validateInput: (input) => (Array.isArray(input.values) ? null : "Provide node values."),
  examples: [
    { name: "5 Nodes", inputLabel: "[7,13,11,10,1]", input: { values: [7, 13, 11, 10, 1] }, expectedOutput: [7, 13, 11, 10, 1] },
  ],
  approaches: [
    {
      id: "hash-map",
      name: "Identity Map",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Two passes: allocate clones, then wire next/random pointers."],
      steps: ["Pass 1: map[cur] = new Node(cur.val).", "Pass 2: wire next and random via map.", "Return map[head]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pass", "node", "cloned"],
      simulate: (input) => {
        const vals = (Array.isArray(input.values) ? input.values : [7, 13, 11, 10, 1]).map(Number);
        const sb = new StepBuilder();
        const mapView: Record<string, string> = {};
        const clones: number[] = [];

        for (let i = 0; i < vals.length; i++) {
          mapView[`n${i}(${vals[i]})`] = `c${i}(${vals[i]})`;
          clones.push(vals[i]);
          sb.add({
            operation: `Clone node #${i} (${vals[i]})`,
            javaLines: [5],
            pythonLines: [7],
            variables: { i, val: vals[i] },
            pointers: { cur: i },
            dataStructures: {
              nodes: vals,
              listTitle: "Original List",
              extraLists: [{ title: "Cloned Nodes", nodes: [...clones] }],
              map: { ...mapView },
              mapTitle: "old → copy",
            },
            highlights: [{ target: "node", key: i, color: "blue", label: `n${i}` }],
            explanation: `Pass 1: created clone c${i}(${vals[i]}) and stored in map.`,
            isIterationBoundary: true,
            dryRun: { pass: "1", node: `n${i}(${vals[i]})`, cloned: clones.length },
          });
        }

        sb.add({
          operation: "Pass 2: Wire next & random",
          javaLines: [7, 8],
          pythonLines: [10, 11],
          variables: { wired: vals.length, result: [...clones] },
          dataStructures: {
            nodes: vals,
            listTitle: "Original List",
            extraLists: [{ title: "Deep Copy (wired)", nodes: [...clones] }],
            map: { ...mapView },
            mapTitle: "old → copy",
          },
          explanation: "Wired copy.next and copy.random using old → copy identity map.",
          output: [...clones],
          isOutputStep: true,
          dryRun: { pass: "2", node: "all", cloned: clones.length },
        });
        return sb.build();
      },
    },
  ],
};
