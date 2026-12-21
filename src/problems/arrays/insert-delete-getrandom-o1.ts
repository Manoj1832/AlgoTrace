import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class RandomizedSet {
    private List<Integer> list = new ArrayList<>();
    private Map<Integer, Integer> pos = new HashMap<>();
    private Random rand = new Random();
    public boolean insert(int val) {
        if (pos.containsKey(val)) return false;
        pos.put(val, list.size());
        list.add(val);
        return true;
    }
    public boolean remove(int val) {
        if (!pos.containsKey(val)) return false;
        int idx = pos.get(val), last = list.get(list.size() - 1);
        list.set(idx, last); pos.put(last, idx);
        list.remove(list.size() - 1); pos.remove(val);
        return true;
    }
    public int getRandom() { return list.get(rand.nextInt(list.size())); }
}`;

const PYTHON = `class RandomizedSet:
    def __init__(self):
        self.arr: list[int] = []
        self.pos: dict[int, int] = {}
    def insert(self, val: int) -> bool:
        if val in self.pos: return False
        self.pos[val] = len(self.arr)
        self.arr.append(val)
        return True
    def remove(self, val: int) -> bool:
        if val not in self.pos: return False
        idx, last = self.pos[val], self.arr[-1]
        self.arr[idx], self.pos[last] = last, idx
        self.arr.pop(); del self.pos[val]
        return True
    def getRandom(self) -> int:
        return random.choice(self.arr)`;

export const randomizedSetProblem: ProblemDefinition = {
  id: 380,
  slug: "insert-delete-getrandom-o1",
  title: "Insert Delete GetRandom O(1)",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Array + Index Map Swap-Delete",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/insert-delete-getrandom-o1/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/insert-delete-getrandom-o1/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0380.Insert%20Delete%20GetRandom%20O%281%29" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/380/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/insert-delete-getrandom-o1" },
  ],
  explanation: {
    problem: "Design a set supporting insert, remove, and getRandom in average O(1) time.",
    intuition: ["Store values in an ArrayList for O(1) random indexing.", "Store value → index in a HashMap for O(1) lookup.", "On remove(val), swap val with the last element, update last's index, then pop the end."],
    whyItWorks: "Swap-with-last eliminates O(n) array shifting while keeping the array dense for uniform random picks.",
    commonMistake: ["Deleting val from pos BEFORE updating pos.put(last, idx) fails when val IS the last element."],
    edgeCases: ["Removing the only/last element", "Duplicate insert returns false"],
    followUps: [{ question: "Allow duplicates?", answer: "Map value → Set of indices (LeetCode 381)." }],
    hints: ["Swap removed element with the last element, update map, then pop."],
  },
  inputFields: [{ key: "ops", label: "operations (JSON)", type: "string", placeholder: '["insert:1","remove:2","insert:2","remove:1","insert:2"]' }],
  validateInput: (input) => (Array.isArray(input.ops) && input.ops.length > 0 ? null : "Provide operations array."),
  examples: [
    { name: "Standard", inputLabel: "ins 1, rem 2, ins 2, rem 1, ins 2", input: { ops: ["insert:1", "remove:2", "insert:2", "remove:1", "insert:2"] }, expectedOutput: [true, false, true, true, false] },
  ],
  approaches: [
    {
      id: "array-map",
      name: "Array + Index Map",
      isOptimal: true,
      timeComplexity: "O(1) avg per op",
      spaceComplexity: "O(n)",
      intuition: ["Dense array + val→index map with swap-with-last delete."],
      steps: ["insert: append to array and store index.", "remove: swap with last, update last's index, pop.", "getRandom: random index in array."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "res", "array"],
      simulate: (input) => {
        const ops = (Array.isArray(input.ops) ? input.ops : ["insert:1", "remove:2", "insert:2", "remove:1", "insert:2"]).map(String);
        const arr: number[] = [];
        const pos: Record<string, number> = {};
        const outputs: boolean[] = [];
        const sb = new StepBuilder();

        for (let i = 0; i < ops.length; i++) {
          const [cmd, rawVal] = ops[i].split(":");
          const val = Number(rawVal);
          let ok = false;
          if (cmd === "insert") {
            if (pos[String(val)] === undefined) {
              pos[String(val)] = arr.length;
              arr.push(val);
              ok = true;
            }
          } else if (cmd === "remove") {
            if (pos[String(val)] !== undefined) {
              const idx = pos[String(val)];
              const last = arr[arr.length - 1];
              arr[idx] = last;
              pos[String(last)] = idx;
              arr.pop();
              delete pos[String(val)];
              ok = true;
            }
          }
          outputs.push(ok);
          sb.add({
            operation: `${cmd}(${val}) → ${ok}`,
            javaLines: cmd === "insert" ? [6, 7, 8] : [12, 13, 14, 15],
            pythonLines: cmd === "insert" ? [6, 7, 8] : [11, 12, 13, 14],
            variables: { op: cmd, val, ok, size: arr.length },
            dataStructures: { array: [...arr], arrayLabel: "backing array", map: { ...pos }, mapTitle: "val → idx", ans: outputs.map(String) },
            explanation: `${cmd}(${val}) returned ${ok}. Array: [${arr.join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { op: `${cmd}(${val})`, res: String(ok), array: JSON.stringify(arr) },
          });
        }

        sb.add({ operation: "Done", javaLines: [18], pythonLines: [17], variables: { result: outputs }, dataStructures: { array: [...arr], arrayLabel: "backing array", map: { ...pos }, mapTitle: "val → idx", ans: outputs.map(String) }, explanation: `Completed ${ops.length} operations.`, output: outputs, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
