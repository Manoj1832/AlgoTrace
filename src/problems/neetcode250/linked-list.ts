import { listTrace, listValidation } from "@/engine/lists";
import type { ProblemDefinition } from "@/engine/types";
import { makeNCProblem } from "./helpers";

export const NC_LINKED_LIST: ProblemDefinition[] = [
  makeNCProblem({
    id: 206,
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    difficulty: "Easy",
    category: "linked-list",
    pattern: "Iterative Pointer Rewire",
    visualizer: "linked-list",
    approachId: "iter-reverse",
    approachName: "prev / curr / next Rewire",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Reverse a singly linked list in place and return the new head.",
    intuition: [
      "Keep prev = null and curr = head.",
      "Save next = curr.next, flip curr.next = prev.",
      "Advance prev = curr and curr = next until curr is null.",
    ],
    whyItWorks:
      "Every step extends the reversed prefix by one node without losing access to the remaining suffix.",
    commonMistake: ["Assigning curr.next = prev before saving next loses the rest of the list."],
    edgeCases: ["Empty list → []", "Single node stays unchanged"],
    followUp: ["Recursive version space?", "O(n) call stack space."],
    hint: "Save next before flipping curr.next = prev.",
    javaCode: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode nxt = cur.next;
            cur.next = prev;
            prev = cur;
            cur = nxt;
        }
        return prev;
    }
}`,
    pythonCode: `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev, cur = None, head
        while cur:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        return prev`,
    inputFields: [{ key: "head", label: "head", type: "number-array", placeholder: "[1,2,3,4,5]" }],
    examples: [
      {
        name: "Example 1",
        inputLabel: "[1,2,3,4,5]",
        input: { head: [1, 2, 3, 4, 5] },
        expectedOutput: [5, 4, 3, 2, 1],
      },
    ],
    validateInput: listValidation(206),
    ...listTrace(206),
  }),

  makeNCProblem({
    id: 143,
    slug: "reorder-list",
    title: "Reorder List",
    difficulty: "Medium",
    category: "linked-list",
    pattern: "Split + Reverse + Zip",
    visualizer: "linked-list",
    approachId: "reorder-3step",
    approachName: "Mid Split → Reverse → Interleave",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Reorder L0 → L1 → … → Ln into L0 → Ln → L1 → Ln-1 → … in place.",
    intuition: [
      "Find middle using slow/fast pointers.",
      "Reverse the second half.",
      "Interleave nodes alternating from first and reversed second half.",
    ],
    whyItWorks:
      "Three simple O(n) in-place operations achieve the exact alternating zip in O(1) extra space.",
    commonMistake: ["Forgetting to cut slow.next = null creates a cycle during interleaving."],
    edgeCases: ["Even length [1,2,3,4] → [1,4,2,3]", "Odd length [1,2,3,4,5] → [1,5,2,4,3]"],
    followUp: ["Can you solve with a deque?", "Yes, in O(n) extra space."],
    hint: "Split at middle, reverse second half, merge alternatingly.",
    javaCode: `class Solution {
    public void reorderList(ListNode head) {
        if (head == null) return;
        ListNode s = head, f = head;
        while (f.next != null && f.next.next != null) { s = s.next; f = f.next.next; }
        ListNode prev = null, cur = s.next; s.next = null;
        while (cur != null) { ListNode n = cur.next; cur.next = prev; prev = cur; cur = n; }
        ListNode a = head, b = prev;
        while (b != null) {
            ListNode n1 = a.next, n2 = b.next;
            a.next = b; b.next = n1;
            a = n1; b = n2;
        }
    }
}`,
    pythonCode: `class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        if not head: return
        s = f = head
        while f.next and f.next.next:
            s, f = s.next, f.next.next
        prev, cur = None, s.next
        s.next = None
        while cur:
            cur.next, prev, cur = prev, cur, cur.next
        a, b = head, prev
        while b:
            n1, n2 = a.next, b.next
            a.next, b.next = b, n1
            a, b = n1, n2`,
    inputFields: [{ key: "head", label: "head", type: "number-array", placeholder: "[1,2,3,4,5]" }],
    examples: [
      {
        name: "Odd",
        inputLabel: "[1,2,3,4,5]",
        input: { head: [1, 2, 3, 4, 5] },
        expectedOutput: [1, 5, 2, 4, 3],
      },
      { name: "Even", inputLabel: "[1,2,3,4]", input: { head: [1, 2, 3, 4] }, expectedOutput: [1, 4, 2, 3] },
    ],
    validateInput: listValidation(143),
    ...listTrace(143),
  }),

  makeNCProblem({
    id: 287,
    slug: "find-the-duplicate-number",
    title: "Find the Duplicate Number",
    difficulty: "Medium",
    category: "linked-list",
    pattern: "Floyd's Cycle Detection",
    visualizer: "array",
    approachId: "floyd-dup",
    approachName: "Tortoise & Hare on Indices",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem:
      "Find the single duplicate value in an array of n+1 ints in [1..n] without modifying it or using extra space.",
    intuition: [
      "Interpret i → nums[i] as a functional linked list.",
      "The duplicate value creates a cycle entry node.",
      "Phase 1 finds meeting point with slow/fast; Phase 2 resets slow=0 and moves both by 1 to meet at the duplicate.",
    ],
    whyItWorks:
      "Floyd's algorithm guarantees distance from 0 to cycle entry equals distance from meeting point to cycle entry mod cycle length.",
    commonMistake: ["Starting slow=0, fast=0 and immediately testing `slow == fast` exits before advancing."],
    edgeCases: ["Value repeated 3+ times still works"],
    followUp: ["Why not sum formula?", "A duplicate can repeat more than twice (e.g. [2,2,2,2,2])."],
    hint: "Treat nums[i] as the next pointer and run Floyd's cycle finder.",
    javaCode: `class Solution {
    public int findDuplicate(int[] nums) {
        int slow = nums[0], fast = nums[nums[0]];
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[nums[fast]];
        }
        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
        }
        return slow;
    }
}`,
    pythonCode: `class Solution:
    def findDuplicate(self, nums: list[int]) -> int:
        slow, fast = nums[0], nums[nums[0]]
        while slow != fast:
            slow = nums[slow]
            fast = nums[nums[fast]]
        slow = 0
        while slow != fast:
            slow = nums[slow]
            fast = nums[fast]
        return slow`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,3,4,2,2]" }],
    examples: [
      { name: "Example 1", inputLabel: "[1,3,4,2,2]", input: { nums: [1, 3, 4, 2, 2] }, expectedOutput: 2 },
    ],
    validateInput: listValidation(287),
    ...listTrace(287),
  }),

  makeNCProblem({
    id: 622,
    slug: "design-circular-queue",
    title: "Design Circular Queue",
    difficulty: "Medium",
    category: "linked-list",
    pattern: "Ring Buffer",
    visualizer: "queue",
    approachId: "ring-buffer",
    approachName: "Modulo Array Ring Buffer",
    timeComplexity: "O(1) all ops",
    spaceComplexity: "O(k)",
    problem:
      "Design a fixed-capacity circular queue supporting enQueue, deQueue, Front, Rear, isEmpty, and isFull.",
    intuition: [
      "Store elements in array q[k] with head, size.",
      "Write rear at (head + size) % k.",
      "Dequeue by advancing head = (head + 1) % k and decrementing size.",
    ],
    whyItWorks: "Tracking size removes the classic ambiguity between full and empty when head == tail.",
    commonMistake: ["Forgetting modulo wrapping wastes freed front slots."],
    edgeCases: ["Enqueue when full returns false", "Dequeue when empty returns false"],
    followUp: ["Can you build it with a linked list?", "Yes, keeping head/tail pointers and count."],
    hint: "Use head and size with (head + size) % k for tail.",
    javaCode: `class MyCircularQueue {
    private final int[] q;
    private int head = 0, size = 0;
    public MyCircularQueue(int k) { q = new int[k]; }
    public boolean enQueue(int v) {
        if (size == q.length) return false;
        q[(head + size++) % q.length] = v;
        return true;
    }
    public boolean deQueue() {
        if (size == 0) return false;
        head = (head + 1) % q.length; size--;
        return true;
    }
    public int Front() { return size == 0 ? -1 : q[head]; }
    public int Rear() { return size == 0 ? -1 : q[(head + size - 1) % q.length]; }
    public boolean isEmpty() { return size == 0; }
    public boolean isFull() { return size == q.length; }
}`,
    pythonCode: `class MyCircularQueue:
    def __init__(self, k: int) -> None:
        self.q = [0] * k
        self.head = self.size = 0
    def enQueue(self, v: int) -> bool:
        if self.size == len(self.q): return False
        self.q[(self.head + self.size) % len(self.q)] = v
        self.size += 1
        return True
    def deQueue(self) -> bool:
        if self.size == 0: return False
        self.head = (self.head + 1) % len(self.q)
        self.size -= 1
        return True
    def Front(self) -> int: return -1 if self.size == 0 else self.q[self.head]
    def Rear(self) -> int: return -1 if self.size == 0 else self.q[(self.head + self.size - 1) % len(self.q)]
    def isEmpty(self): return self.size == 0
    def isFull(self): return self.size == len(self.q)`,
    inputFields: [
      { key: "k", label: "capacity", type: "number", placeholder: "3" },
      {
        key: "ops",
        label: "ops (JSON)",
        type: "string-array",
        placeholder: '["en 1","en 2","en 3","en 4","de","en 4","Rear"]',
      },
    ],
    examples: [
      {
        name: "Wrap Around",
        inputLabel: "k=3: en1,2,3,4, de, en4, Rear",
        input: { k: 3, ops: ["en 1", "en 2", "en 3", "en 4", "de", "en 4", "Rear"] },
        expectedOutput: [true, true, true, false, true, true, 4],
      },
    ],
    validateInput: listValidation(622),
    ...listTrace(622),
  }),

  makeNCProblem({
    id: 460,
    slug: "lfu-cache",
    title: "LFU Cache",
    difficulty: "Hard",
    category: "linked-list",
    pattern: "Freq Buckets + Linked Order",
    visualizer: "hashmap",
    approachId: "lfu-buckets",
    approachName: "Min-Freq Bucketed Map",
    timeComplexity: "O(1) get/put",
    spaceComplexity: "O(capacity)",
    problem: "Evict the least frequently used key (ties broken by least recently used) in O(1) time.",
    intuition: [
      "Store key→(val, freq) and freq→ordered set/DLL of keys.",
      "Touching a key moves it from freq f to f+1, updating minFreq when f empties.",
      "On overflow, evict the oldest key in bucket minFreq.",
    ],
    whyItWorks: "Bucketed linked lists give O(1) eviction, lookup, and frequency promotion.",
    commonMistake: ["Forgetting to reset minFreq = 1 on every brand-new key insertion."],
    edgeCases: ["capacity == 0 rejects all puts"],
    followUp: [
      "How does this differ from LRU?",
      "LRU orders solely by recency; LFU orders by (frequency, recency).",
    ],
    hint: "Group keys by access count and evict oldest key from minFreq.",
    javaCode: `class LFUCache {
    private final int cap;
    private int minF = 0;
    private final Map<Integer, int[]> kvf = new HashMap<>();
    private final Map<Integer, LinkedHashSet<Integer>> buckets = new HashMap<>();
    public LFUCache(int capacity) { cap = capacity; }
    public int get(int key) {
        if (!kvf.containsKey(key)) return -1;
        touch(key);
        return kvf.get(key)[0];
    }
    public void put(int key, int val) {
        if (cap == 0) return;
        if (kvf.containsKey(key)) { kvf.get(key)[0] = val; touch(key); return; }
        if (kvf.size() == cap) {
            int ev = buckets.get(minF).iterator().next();
            buckets.get(minF).remove(ev); kvf.remove(ev);
        }
        kvf.put(key, new int[]{val, 1});
        buckets.computeIfAbsent(1, k -> new LinkedHashSet<>()).add(key);
        minF = 1;
    }
    private void touch(int key) {
        int[] e = kvf.get(key); int f = e[1]++;
        buckets.get(f).remove(key);
        if (buckets.get(f).isEmpty() && f == minF) minF++;
        buckets.computeIfAbsent(f + 1, k -> new LinkedHashSet<>()).add(key);
    }
}`,
    pythonCode: `class LFUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.min_f = 0
        self.kvf: dict[int, list[int]] = {}
        self.buckets: dict[int, dict[int, None]] = {}
    def _touch(self, key: int) -> None:
        f = self.kvf[key][1]
        self.kvf[key][1] = f + 1
        del self.buckets[f][key]
        if not self.buckets[f] and f == self.min_f:
            self.min_f += 1
        self.buckets.setdefault(f + 1, {})[key] = None
    def get(self, key: int) -> int:
        if key not in self.kvf: return -1
        self._touch(key)
        return self.kvf[key][0]
    def put(self, key: int, val: int) -> None:
        if self.cap == 0: return
        if key in self.kvf:
            self.kvf[key][0] = val; self._touch(key); return
        if len(self.kvf) == self.cap:
            ev = next(iter(self.buckets[self.min_f]))
            del self.buckets[self.min_f][ev]; del self.kvf[ev]
        self.kvf[key] = [val, 1]
        self.buckets.setdefault(1, {})[key] = None
        self.min_f = 1`,
    inputFields: [
      { key: "cap", label: "capacity", type: "number", placeholder: "2" },
      {
        key: "ops",
        label: "ops (JSON)",
        type: "string-array",
        placeholder: '["put 1 1","put 2 2","get 1","put 3 3","get 2","get 3"]',
      },
    ],
    examples: [
      {
        name: "Example 1",
        inputLabel: "cap=2: put(1,1),put(2,2),get(1),put(3,3),get(2),get(3)",
        input: { cap: 2, ops: ["put 1 1", "put 2 2", "get 1", "put 3 3", "get 2", "get 3"] },
        expectedOutput: [1, -1, 3],
      },
    ],
    validateInput: listValidation(460),
    ...listTrace(460),
  }),
];
