import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_LINKED_LIST: ProblemDefinition[] = [
  buildProblem({
    id: 2, slug: "add-two-numbers", title: "Add Two Numbers", difficulty: "Medium",
    category: "linked-list", pattern: "Dummy Head + Carry", visualizer: "linked-list",
    time: "O(max(m, n))", space: "O(1) extra",
    summary: "Add two non-negative integers represented as reversed linked lists and return the sum as a linked list.",
    intuition: ["Digits are already least-significant first.", "Sum l1 + l2 + carry node by node.", "Keep looping while carry > 0."],
    whyItWorks: "Matches grade-school column addition directly from units digit upward.",
    mistake: "Forgetting the final carry node (e.g., 5 + 5 → [0, 1]).",
    edgeCases: ["Different list lengths", "Final carry produces extra node"],
    followUpQ: "What if digits were stored most-significant first?", followUpA: "Reverse both lists first or use two stacks (LeetCode 445).",
    javaCode: `class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), cur = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) { sum += l1.val; l1 = l1.next; }
            if (l2 != null) { sum += l2.val; l2 = l2.next; }
            carry = sum / 10;
            cur.next = new ListNode(sum % 10);
            cur = cur.next;
        }
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = cur = ListNode(0)
        carry = 0
        while l1 or l2 or carry:
            total = carry
            if l1: total += l1.val; l1 = l1.next
            if l2: total += l2.val; l2 = l2.next
            carry, digit = divmod(total, 10)
            cur.next = ListNode(digit)
            cur = cur.next
        return dummy.next`,
    sampleInput: { l1: [2, 4, 3], l2: [5, 6, 4] }, sampleLabel: "[2,4,3] + [5,6,4]", expectedOutput: [7, 0, 8],
  }),
  buildProblem({
    id: 21, slug: "merge-two-sorted-lists", title: "Merge Two Sorted Lists", difficulty: "Easy",
    category: "linked-list", pattern: "Dummy Head Merge", visualizer: "linked-list",
    time: "O(m + n)", space: "O(1)",
    summary: "Merge two sorted linked lists into one sorted list by splicing existing nodes.",
    intuition: ["Use a dummy head to simplify appending.", "Always attach the smaller head node and advance it.", "Attach whichever list remains at the end."],
    whyItWorks: "Greedy head selection keeps the merged list sorted at every step.",
    mistake: "Forgetting to attach the non-empty tail after the loop.",
    edgeCases: ["One or both lists empty"],
    followUpQ: "How to merge K sorted lists?", followUpA: "Use a min-heap or pairwise divide-and-conquer merge (LeetCode 23).",
    javaCode: `class Solution {
    public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
            else { tail.next = l2; l2 = l2.next; }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
    def mergeTwoLists(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode(0)
        while l1 and l2:
            if l1.val <= l2.val:
                tail.next, l1 = l1, l1.next
            else:
                tail.next, l2 = l2, l2.next
            tail = tail.next
        tail.next = l1 or l2
        return dummy.next`,
    sampleInput: { l1: [1, 2, 4], l2: [1, 3, 4] }, sampleLabel: "[1,2,4] & [1,3,4]", expectedOutput: [1, 1, 2, 3, 4, 4],
  }),
  buildProblem({
    id: 138, slug: "copy-list-with-random-pointer", title: "Copy List with Random Pointer", difficulty: "Medium",
    category: "linked-list", pattern: "HashMap Node Cloning", visualizer: "linked-list",
    time: "O(n)", space: "O(n)",
    summary: "Construct a deep copy of a linked list where each node has both next and random pointers.",
    intuition: ["Pass 1: map every original node to a newly created copy node.", "Pass 2: wire copy.next and copy.random using the map."],
    whyItWorks: "Pre-creating all copy nodes solves forward and cyclic random references cleanly.",
    mistake: "Trying to wire random pointers before target copies exist.",
    edgeCases: ["Empty list", "Self-referencing random pointer"],
    followUpQ: "Can this be done in O(1) extra space?", followUpA: "Yes, interleave copy nodes right after originals, set random pointers, then detach.",
    javaCode: `class Solution {
    public Node copyRandomList(Node head) {
        if (head == null) return null;
        Map<Node, Node> map = new HashMap<>();
        for (Node cur = head; cur != null; cur = cur.next) {
            map.put(cur, new Node(cur.val));
        }
        for (Node cur = head; cur != null; cur = cur.next) {
            map.get(cur).next = map.get(cur.next);
            map.get(cur).random = map.get(cur.random);
        }
        return map.get(head);
    }
}`,
    pythonCode: `class Solution:
    def copyRandomList(self, head: Optional[Node]) -> Optional[Node]:
        if not head:
            return None
        copies: dict[Node, Node] = {}
        cur = head
        while cur:
            copies[cur] = Node(cur.val)
            cur = cur.next
        cur = head
        while cur:
            copies[cur].next = copies.get(cur.next)
            copies[cur].random = copies.get(cur.random)
            cur = cur.next
        return copies[head]`,
    sampleInput: { nodes: [7, 13, 11, 10, 1] }, sampleLabel: "[7,13,11,10,1] with random ptrs", expectedOutput: [7, 13, 11, 10, 1],
  }),
  buildProblem({
    id: 92, slug: "reverse-linked-list-ii", title: "Reverse Linked List II", difficulty: "Medium",
    category: "linked-list", pattern: "In-Place Head Insertion", visualizer: "linked-list",
    time: "O(n)", space: "O(1)",
    summary: "Reverse the nodes of a linked list from position left to position right (1-indexed) in one pass.",
    intuition: ["Move prev to node just before left.", "Repeatedly take cur.next and insert it right after prev."],
    whyItWorks: "Moving each node to the front of the sublist reverses the range in-place in one pass.",
    mistake: "Not using a dummy node fails when left == 1.",
    edgeCases: ["left == right (no-op)", "left == 1 (head changes)"],
    followUpQ: "How to reverse in groups of k?", followUpA: "Apply reversal iteratively per k-node segment (LeetCode 25).",
    javaCode: `class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        ListNode dummy = new ListNode(0, head), prev = dummy;
        for (int i = 1; i < left; i++) prev = prev.next;
        ListNode cur = prev.next;
        for (int i = 0; i < right - left; i++) {
            ListNode move = cur.next;
            cur.next = move.next;
            move.next = prev.next;
            prev.next = move;
        }
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
    def reverseBetween(self, head: Optional[ListNode], left: int, right: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        prev = dummy
        for _ in range(left - 1):
            prev = prev.next
        cur = prev.next
        for _ in range(right - left):
            move = cur.next
            cur.next = move.next
            move.next = prev.next
            prev.next = move
        return dummy.next`,
    sampleInput: { head: [1, 2, 3, 4, 5], left: 2, right: 4 }, sampleLabel: "[1,2,3,4,5], l=2, r=4", expectedOutput: [1, 4, 3, 2, 5],
  }),
  buildProblem({
    id: 25, slug: "reverse-nodes-in-k-group", title: "Reverse Nodes in k-Group", difficulty: "Hard",
    category: "linked-list", pattern: "Group Reversal", visualizer: "linked-list",
    time: "O(n)", space: "O(1)",
    summary: "Reverse nodes of a linked list k at a time, leaving trailing nodes fewer than k unchanged.",
    intuition: ["Check if k nodes remain ahead.", "Reverse exactly k nodes and reconnect prevGroup tail and nextGroup head."],
    whyItWorks: "Checking length before reversing ensures leftover nodes keep original order.",
    mistake: "Reversing the final partial group instead of leaving it intact.",
    edgeCases: ["k == 1 (no-op)", "k == n (reverse entire list)"],
    followUpQ: "Why is iterative better than recursive here?", followUpA: "Iterative uses O(1) space instead of O(n/k) call stack.",
    javaCode: `class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), groupPrev = dummy;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;
            ListNode groupNext = kth.next, prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) {
                ListNode nxt = cur.next;
                cur.next = prev;
                prev = cur;
                cur = nxt;
            }
            ListNode tmp = groupPrev.next;
            groupPrev.next = kth;
            groupPrev = tmp;
        }
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        group_prev = dummy
        while True:
            kth = group_prev
            for _ in range(k):
                kth = kth.next
                if not kth:
                    return dummy.next
            group_next = kth.next
            prev, cur = group_next, group_prev.next
            while cur != group_next:
                nxt = cur.next
                cur.next = prev
                prev = cur
                cur = nxt
            tmp = group_prev.next
            group_prev.next = kth
            group_prev = tmp`,
    sampleInput: { head: [1, 2, 3, 4, 5], k: 2 }, sampleLabel: "[1,2,3,4,5], k=2", expectedOutput: [2, 1, 4, 3, 5],
  }),
  buildProblem({
    id: 19, slug: "remove-nth-node-from-end-of-list", title: "Remove Nth Node From End of List", difficulty: "Medium",
    category: "linked-list", pattern: "Fixed-Gap Two Pointers", visualizer: "linked-list",
    time: "O(n)", space: "O(1)",
    summary: "Remove the nth node from the end of a linked list in one pass and return its head.",
    intuition: ["Start fast and slow at a dummy head.", "Advance fast n steps ahead.", "Move both together until fast reaches the tail; delete slow.next."],
    whyItWorks: "Maintaining a fixed gap of n puts slow right before the target node when fast hits the end.",
    mistake: "Failing when removing the head node (solved cleanly by dummy node).",
    edgeCases: ["Single node list [1], n=1 → []", "Removing head node"],
    followUpQ: "What if we did two passes?", followUpA: "Still O(n), but one-pass gap pointers is preferred in interviews.",
    javaCode: `class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
        for (int i = 0; i < n; i++) fast = fast.next;
        while (fast.next != null) {
            slow = slow.next;
            fast = fast.next;
        }
        slow.next = slow.next.next;
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        slow = fast = dummy
        for _ in range(n):
            fast = fast.next
        while fast.next:
            slow = slow.next
            fast = fast.next
        slow.next = slow.next.next
        return dummy.next`,
    sampleInput: { head: [1, 2, 3, 4, 5], n: 2 }, sampleLabel: "[1,2,3,4,5], n=2", expectedOutput: [1, 2, 3, 5],
  }),
  buildProblem({
    id: 82, slug: "remove-duplicates-from-sorted-list-ii", title: "Remove Duplicates from Sorted List II",
    difficulty: "Medium", category: "linked-list", pattern: "Dummy Head Skip Runs", visualizer: "linked-list",
    time: "O(n)", space: "O(1)",
    summary: "Delete all nodes that have duplicate numbers from a sorted linked list, leaving only distinct values.",
    intuition: ["Use a dummy head in case the first run is duplicated.", "When cur.val == cur.next.val, skip all nodes with that value and link prev.next past them."],
    whyItWorks: "Checking ahead lets prev unlink an entire duplicate run atomically.",
    mistake: "Leaving one copy of the duplicated value instead of removing all copies.",
    edgeCases: ["All nodes duplicated → null", "Duplicates at the very head"],
    followUpQ: "How does this differ from LeetCode 83?", followUpA: "LC 83 keeps one copy of each duplicate; LC 82 deletes all copies.",
    javaCode: `class Solution {
    public ListNode deleteDuplicates(ListNode head) {
        ListNode dummy = new ListNode(0, head), prev = dummy;
        while (head != null) {
            if (head.next != null && head.val == head.next.val) {
                while (head.next != null && head.val == head.next.val) head = head.next;
                prev.next = head.next;
            } else {
                prev = prev.next;
            }
            head = head.next;
        }
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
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
        return dummy.next`,
    sampleInput: { head: [1, 2, 3, 3, 4, 4, 5] }, sampleLabel: "[1,2,3,3,4,4,5]", expectedOutput: [1, 2, 5],
  }),
  buildProblem({
    id: 61, slug: "rotate-list", title: "Rotate List", difficulty: "Medium",
    category: "linked-list", pattern: "Form Ring & Break", visualizer: "linked-list",
    time: "O(n)", space: "O(1)",
    summary: "Rotate a linked list to the right by k places.",
    intuition: ["Compute length len and locate tail.", "Connect tail.next = head to form a ring.", "Walk len - (k % len) steps to find newTail, break the ring."],
    whyItWorks: "Rotating right by k places makes node (len - k % len) the new head.",
    mistake: "Forgetting k %= len when k >= len.",
    edgeCases: ["Empty list", "k is multiple of len"],
    followUpQ: "What if k is huge (e.g. 10^9)?", followUpA: "k %= len handles it in O(1).",
    javaCode: `class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null || k == 0) return head;
        int len = 1;
        ListNode tail = head;
        while (tail.next != null) { tail = tail.next; len++; }
        k %= len;
        if (k == 0) return head;
        tail.next = head;
        ListNode newTail = head;
        for (int i = 0; i < len - k - 1; i++) newTail = newTail.next;
        ListNode newHead = newTail.next;
        newTail.next = null;
        return newHead;
    }
}`,
    pythonCode: `class Solution:
    def rotateRight(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        if not head or not head.next or k == 0:
            return head
        length, tail = 1, head
        while tail.next:
            tail = tail.next
            length += 1
        k %= length
        if k == 0:
            return head
        tail.next = head
        new_tail = head
        for _ in range(length - k - 1):
            new_tail = new_tail.next
        new_head = new_tail.next
        new_tail.next = None
        return new_head`,
    sampleInput: { head: [1, 2, 3, 4, 5], k: 2 }, sampleLabel: "[1,2,3,4,5], k=2", expectedOutput: [4, 5, 1, 2, 3],
  }),
  buildProblem({
    id: 86, slug: "partition-list", title: "Partition List", difficulty: "Medium",
    category: "linked-list", pattern: "Two Dummy Lists", visualizer: "linked-list",
    time: "O(n)", space: "O(1)",
    summary: "Partition a linked list around x so all nodes < x appear before nodes >= x, preserving relative order.",
    intuition: ["Maintain two dummy chains: less (< x) and greater (>= x).", "Terminate greater.next = null to prevent cycles.", "Connect less.next = greaterHead."],
    whyItWorks: "Appending in order preserves exact relative order of both partitions.",
    mistake: "Forgetting greater.next = null creates a cycle when the original tail moved to less.",
    edgeCases: ["All nodes < x", "All nodes >= x"],
    followUpQ: "Does it allocate new nodes?", followUpA: "No, it only rewires existing next pointers (only 2 dummy nodes created).",
    javaCode: `class Solution {
    public ListNode partition(ListNode head, int x) {
        ListNode sDummy = new ListNode(0), lDummy = new ListNode(0);
        ListNode small = sDummy, large = lDummy;
        while (head != null) {
            if (head.val < x) { small.next = head; small = small.next; }
            else { large.next = head; large = large.next; }
            head = head.next;
        }
        large.next = null;
        small.next = lDummy.next;
        return sDummy.next;
    }
}`,
    pythonCode: `class Solution:
    def partition(self, head: Optional[ListNode], x: int) -> Optional[ListNode]:
        s_dummy = small = ListNode(0)
        l_dummy = large = ListNode(0)
        while head:
            if head.val < x:
                small.next = head; small = small.next
            else:
                large.next = head; large = large.next
            head = head.next
        large.next = None
        small.next = l_dummy.next
        return s_dummy.next`,
    sampleInput: { head: [1, 4, 3, 2, 5, 2], x: 3 }, sampleLabel: "[1,4,3,2,5,2], x=3", expectedOutput: [1, 2, 2, 4, 3, 5],
  }),
  buildProblem({
    id: 146, slug: "lru-cache", title: "LRU Cache", difficulty: "Medium",
    category: "linked-list", pattern: "HashMap + Doubly Linked List", visualizer: "hashmap",
    time: "O(1) get/put", space: "O(capacity)",
    summary: "Design a Least Recently Used (LRU) cache with O(1) get and put operations.",
    intuition: ["HashMap gives O(1) node lookup by key.", "Doubly linked list keeps MRU at front and LRU at back for O(1) move/evict.", "Dummy head and tail remove all null checks."],
    whyItWorks: "Combining direct hashing with doubly-linked splicing makes every access and eviction O(1).",
    mistake: "Forgetting to remove the evicted key from the HashMap as well as the list.",
    edgeCases: ["Updating an existing key should move it to MRU without evicting"],
    followUpQ: "How would you design an LFU Cache?", followUpA: "Map each frequency count to its own doubly linked list (LeetCode 460).",
    javaCode: `class LRUCache {
    private final int cap;
    private final LinkedHashMap<Integer, Integer> map;
    public LRUCache(int capacity) {
        this.cap = capacity;
        this.map = new LinkedHashMap<>(capacity, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) {
                return size() > cap;
            }
        };
    }
    public int get(int key) { return map.getOrDefault(key, -1); }
    public void put(int key, int value) { map.put(key, value); }
}`,
    pythonCode: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)`,
    sampleInput: { capacity: 2, ops: [1, 2, 1, 3] }, sampleLabel: "cap=2, put(1), put(2), get(1), put(3)", expectedOutput: 1,
  }),
];
