import type { ProblemDefinition } from "@/engine/types";
import { listTrace, listValidation } from "@/engine/lists";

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
    private static class Node {
        int key, val;
        Node next, prev;
        Node(int key, int val) { this.key = key; this.val = val; }
    }
}`;

const PYTHON = `class Node:
    def __init__(self, key, val):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.map = capacity, {}
        self.head, self.tail = Node(0, 0), Node(0, 0)
        self.head.next, self.tail.prev = self.tail, self.head

    def get(self, key):
        if key not in self.map: return -1
        node = self.map[key]
        self.remove(node)
        self.insert_front(node)
        return node.val

    def put(self, key, value):
        if key in self.map: self.remove(self.map[key])
        if len(self.map) == self.cap: self.remove(self.tail.prev)
        self.insert_front(Node(key, value))

    def remove(self, n):
        del self.map[n.key]
        n.prev.next = n.next
        n.next.prev = n.prev

    def insert_front(self, n):
        self.map[n.key] = n
        n.next = self.head.next
        self.head.next.prev = n
        self.head.next = n
        n.prev = self.head`;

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
    {
      label: "doocs/leetcode",
      url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0146.LRU%20Cache",
    },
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
        answer:
          "Map each frequency count to its own doubly linked list plus a minFreq tracker (LeetCode 460).",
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
    { key: "ops", label: "Operations (JSON)", type: "string-array", placeholder: '["put 1 9","get 1"]' },
    { key: "capacity", label: "capacity", type: "number", placeholder: "2" },
  ],
  validateInput: listValidation(146),
  examples: [
    {
      name: "Evict Key 2",
      inputLabel: "cap=2: put(1,1), put(2,2), get(1), put(3,3), get(2)",
      input: {
        capacity: 2,
        ops: ["put 1 1", "put 2 2", "get 1", "put 3 3", "get 2"],
      },
      expectedOutput: -1,
    },
    {
      name: "Update Key (No Evict)",
      inputLabel: "cap=2: put(1,1), put(2,2), put(1,9), put(3,3), get(1)",
      input: {
        capacity: 2,
        ops: ["put 1 1", "put 2 2", "put 1 9", "put 3 3", "get 1"],
      },
      expectedOutput: 9,
    },
    {
      name: "Cap = 1",
      inputLabel: "cap=1: put(5,50), put(6,60), get(6)",
      input: {
        capacity: 1,
        ops: ["put 5 50", "put 6 60", "get 6"],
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
      ...listTrace(146),
    },
  ],
};
