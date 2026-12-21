import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class LRUCache {
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);

    public LRUCache(int capacity) {
        this.cap = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        if (!map.containsKey(key)) return -1;
        Node node = map.get(key);
        remove(node);
        insertFront(node);
        return node.val;
    }

    public void put(int key, int value) {
        if (map.containsKey(key)) remove(map.get(key));
        if (map.size() == cap) remove(tail.prev);
        insertFront(new Node(key, value));
    }

    private void remove(Node n) {
        map.remove(n.key);
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void insertFront(Node n) {
        map.put(n.key, n);
        n.next = head.next;
        head.next.prev = n;
        head.next = n;
        n.prev = head;
    }
}`;

const PYTHON = `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key, last=False)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key, last=False)
        self.cache[key] = value
        if len(self.cache) > self.cap:
            self.cache.popitem(last=True)`;

interface CacheOp {
  op: "put" | "get";
  key: number;
  val?: number;
}

function parseOps(raw: unknown): CacheOp[] {
  if (Array.isArray(raw)) {
    return raw as CacheOp[];
  }
  return [
    { op: "put", key: 1, val: 1 },
    { op: "put", key: 2, val: 2 },
    { op: "get", key: 1 },
    { op: "put", key: 3, val: 3 },
    { op: "get", key: 2 },
  ];
}

export const lruCacheProblem: ProblemDefinition = {
  id: 146,
  slug: "lru-cache",
  title: "LRU Cache",
  difficulty: "Medium",
  category: "linked-list",
  pattern: "HashMap + Doubly Linked List",
  visualizer: "linked-list",
  leetcodeUrl: "https://leetcode.com/problems/lru-cache/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/lru-cache/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0146.LRU%20Cache" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/146/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/lru-cache" },
  ],
  explanation: {
    problem:
      "Design a Least Recently Used (LRU) cache supporting O(1) get(key) and put(key, value). When capacity is exceeded, evict the least recently used key.",
    intuition: [
      "HashMap provides O(1) direct lookup from key to its list node.",
      "Doubly linked list keeps Most Recently Used (MRU) at the front and Least Recently Used (LRU) at the back.",
      "Every get/put updates both structures together in O(1) time.",
    ],
    whyItWorks:
      "Sentinel head and tail nodes eliminate null checks when removing or inserting nodes, so both HashMap and Doubly Linked List stay strictly synchronized.",
    commonMistake: [
      "Forgetting to remove the evicted key from the HashMap when dropping tail.prev.",
      "Forgetting to move an existing key to the front on get() or update put().",
    ],
    edgeCases: [
      "Capacity = 1 (every new key evicts the previous one)",
      "Updating an existing key should NOT evict another key",
      "get() on a missing or evicted key returns -1",
    ],
    followUps: [
      {
        question: "How would you design an LFU (Least Frequently Used) cache?",
        answer: "Map each frequency count to its own doubly linked list plus a minFreq tracker (LeetCode 460).",
      },
      {
        question: "Why a DOUBLY linked list instead of singly linked?",
        answer: "To remove a node from the middle in O(1) without scanning to find its previous node.",
      },
    ],
    hints: [
      "Keep the HashMap and Doubly Linked List side-by-side: map gives O(1) lookup, list gives O(1) reorder/evict.",
      "Place MRU right after head, LRU right before tail.",
    ],
  },
  inputFields: [
    { key: "capacity", label: "capacity", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => {
    const cap = Number(input.capacity);
    if (Number.isNaN(cap) || cap < 1 || cap > 5) return "Capacity must be between 1 and 5.";
    return null;
  },
  examples: [
    {
      name: "Evict Key 2",
      inputLabel: "cap=2: put(1,1), put(2,2), get(1), put(3,3), get(2)",
      input: {
        capacity: 2,
        ops: [
          { op: "put", key: 1, val: 1 },
          { op: "put", key: 2, val: 2 },
          { op: "get", key: 1 },
          { op: "put", key: 3, val: 3 },
          { op: "get", key: 2 },
        ],
      },
      expectedOutput: -1,
    },
    {
      name: "Update Key (No Evict)",
      inputLabel: "cap=2: put(1,1), put(2,2), put(1,9), put(3,3), get(1)",
      input: {
        capacity: 2,
        ops: [
          { op: "put", key: 1, val: 1 },
          { op: "put", key: 2, val: 2 },
          { op: "put", key: 1, val: 9 },
          { op: "put", key: 3, val: 3 },
          { op: "get", key: 1 },
        ],
      },
      expectedOutput: 9,
    },
    {
      name: "Cap = 1",
      inputLabel: "cap=1: put(5,50), put(6,60), get(6)",
      input: {
        capacity: 1,
        ops: [
          { op: "put", key: 5, val: 50 },
          { op: "put", key: 6, val: 60 },
          { op: "get", key: 6 },
        ],
      },
      expectedOutput: 60,
    },
  ],
  approaches: [
    {
      id: "hashmap-dll",
      name: "HashMap + Doubly Linked List",
      isOptimal: true,
      timeComplexity: "O(1)",
      spaceComplexity: "O(capacity)",
      intuition: [
        "Keep both HashMap and Doubly Linked List updated side-by-side.",
        "Front = MRU, Back = LRU.",
      ],
      steps: [
        "Initialize map and dummy head ↔ tail.",
        "On get(k): return -1 if absent; else move node to front and return value.",
        "On put(k, v): remove old node if key exists.",
        "If map.size() == cap, evict tail.prev from both list and map.",
        "Insert new node at front and record in map.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "key", "mapSize", "order (MRU→LRU)"],
      simulate: (input) => {
        const cap = Number(input.capacity ?? 2);
        const ops = parseOps(input.ops);
        const sb = new StepBuilder();

        // Ordered array representing DLL from MRU (index 0) to LRU (end)
        const dll: { key: number; val: number }[] = [];
        const toMap = () => {
          const m: Record<string, string> = {};
          for (const item of dll) m[String(item.key)] = `val=${item.val}`;
          return m;
        };
        const toNodes = () => dll.map((d) => `${d.key}:${d.val}`);
        const ptrs = (): Record<string, number> =>
          dll.length === 0
            ? {}
            : dll.length === 1
              ? { "MRU/LRU": 0 }
              : { MRU: 0, LRU: dll.length - 1 };

        sb.add({
          operation: "Initialize Cache",
          javaLines: [6, 7, 8, 9],
          pythonLines: [4, 5, 6],
          variables: { cap, size: 0 },
          dataStructures: {
            nodes: [],
            listTitle: "Doubly Linked List (MRU ↔ LRU)",
            map: {},
            mapTitle: "HashMap (key → node)",
          },
          explanation: `Create empty LRU cache with capacity ${cap}. Both structures start empty.`,
          dryRun: { op: "init", key: "-", mapSize: 0, "order (MRU→LRU)": "[]" },
        });

        let lastResult: number = -1;

        for (const step of ops) {
          if (step.op === "get") {
            const idx = dll.findIndex((n) => n.key === step.key);
            if (idx === -1) {
              lastResult = -1;
              sb.add({
                operation: `get(${step.key}) → MISS`,
                javaLines: [12, 13],
                pythonLines: [8, 9, 10],
                variables: { op: `get(${step.key})`, result: -1, size: dll.length, cap },
                pointers: ptrs(),
                dataStructures: {
                  nodes: toNodes(),
                  listTitle: "Doubly Linked List (MRU ↔ LRU)",
                  map: toMap(),
                  mapTitle: "HashMap (key → node)",
                },
                condition: `map.contains(${step.key})`,
                conditionResult: false,
                explanation: `Key ${step.key} is not in HashMap (evicted or never inserted). Return -1.`,
                isIterationBoundary: true,
                dryRun: {
                  op: `get(${step.key})`,
                  key: step.key,
                  mapSize: dll.length,
                  "order (MRU→LRU)": JSON.stringify(toNodes()),
                },
              });
            } else {
              const [node] = dll.splice(idx, 1);
              dll.unshift(node);
              lastResult = node.val;
              sb.add({
                operation: `get(${step.key}) → HIT (${node.val})`,
                javaLines: [14, 15, 16, 17],
                pythonLines: [11, 12],
                variables: { op: `get(${step.key})`, result: node.val, size: dll.length, cap },
                pointers: ptrs(),
                dataStructures: {
                  nodes: toNodes(),
                  listTitle: "Doubly Linked List (MRU ↔ LRU)",
                  map: toMap(),
                  mapTitle: "HashMap (key → node)",
                },
                highlights: [
                  { target: "node", key: 0, color: "green", label: "MRU" },
                  { target: "map", key: String(node.key), color: "green", label: "hit" },
                ],
                condition: `map.contains(${step.key})`,
                conditionResult: true,
                explanation: `Found key ${step.key} (val=${node.val}). Move node to MRU front in list.`,
                isIterationBoundary: true,
                dryRun: {
                  op: `get(${step.key})→${node.val}`,
                  key: step.key,
                  mapSize: dll.length,
                  "order (MRU→LRU)": JSON.stringify(toNodes()),
                },
              });
            }
          } else {
            const val = step.val ?? 0;
            const existingIdx = dll.findIndex((n) => n.key === step.key);
            if (existingIdx !== -1) {
              dll.splice(existingIdx, 1);
              dll.unshift({ key: step.key, val });
              sb.add({
                operation: `put(${step.key}, ${val}) — Update & Move Front`,
                javaLines: [21, 23],
                pythonLines: [15, 16, 17],
                variables: { op: `put(${step.key},${val})`, size: dll.length, cap },
                pointers: ptrs(),
                dataStructures: {
                  nodes: toNodes(),
                  listTitle: "Doubly Linked List (MRU ↔ LRU)",
                  map: toMap(),
                  mapTitle: "HashMap (key → node)",
                },
                highlights: [
                  { target: "node", key: 0, color: "orange", label: "upd" },
                  { target: "map", key: String(step.key), color: "orange", label: "upd" },
                ],
                explanation: `Key ${step.key} already exists. Update value to ${val} and move to MRU front.`,
                isIterationBoundary: true,
                dryRun: {
                  op: `put(${step.key},${val})`,
                  key: step.key,
                  mapSize: dll.length,
                  "order (MRU→LRU)": JSON.stringify(toNodes()),
                },
              });
            } else {
              let evicted: { key: number; val: number } | null = null;
              if (dll.length === cap) {
                evicted = dll.pop() ?? null;
              }
              dll.unshift({ key: step.key, val });
              sb.add({
                operation: evicted
                  ? `put(${step.key}, ${val}) — Evict LRU (${evicted.key})`
                  : `put(${step.key}, ${val}) — Insert Front`,
                javaLines: evicted ? [22, 23] : [23],
                pythonLines: evicted ? [17, 18, 19] : [17],
                variables: {
                  op: `put(${step.key},${val})`,
                  ...(evicted ? { evicted: evicted.key } : {}),
                  size: dll.length,
                  cap,
                },
                pointers: ptrs(),
                dataStructures: {
                  nodes: toNodes(),
                  listTitle: "Doubly Linked List (MRU ↔ LRU)",
                  map: toMap(),
                  mapTitle: "HashMap (key → node)",
                },
                highlights: [
                  { target: "node", key: 0, color: "blue", label: "new" },
                  { target: "map", key: String(step.key), color: "blue", label: "put" },
                ],
                explanation: evicted
                  ? `Cache full! Evicted LRU key ${evicted.key} from both list and map, inserted ${step.key}:${val} at MRU.`
                  : `Inserted ${step.key}:${val} at MRU front and added to HashMap.`,
                isIterationBoundary: true,
                dryRun: {
                  op: evicted ? `evict ${evicted.key}, put` : `put(${step.key},${val})`,
                  key: step.key,
                  mapSize: dll.length,
                  "order (MRU→LRU)": JSON.stringify(toNodes()),
                },
              });
            }
          }
        }

        sb.add({
          operation: "Final Cache State",
          javaLines: [17],
          pythonLines: [12],
          variables: { result: lastResult, size: dll.length, cap },
          pointers: ptrs(),
          dataStructures: {
            nodes: toNodes(),
            listTitle: "Doubly Linked List (MRU ↔ LRU)",
            map: toMap(),
            mapTitle: "HashMap (key → node)",
          },
          explanation: `All operations complete. Last get() returned ${lastResult}.`,
          output: lastResult,
          isOutputStep: true,
        });

        return sb.build();
      },
    },
  ],
};
