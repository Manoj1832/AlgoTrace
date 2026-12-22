# Tree simulation plan

Goal: every step answers "where am I, why, and what changed". Call stack sits beside or above the tree.

| Phase | Problems | What each step must show | Status |
|---|---|---|---|
| 1. Traversals | 94, 144, 145 | enter, null, visit, return, call stack, output | done |
| 1. Mutations | 226, 701, 450 | swap, insert, delete cases, successor walk | done |
| 2. Return values | 104, 110, 543, 124, 337, 222 | value returned by each child and how the parent combines it (node badges) | next |
| 3. Path / bounds | 112, 129, 1448, 98, 230, 530, 173 | running sum, max or (low, high) range on the path | planned |
| 4. Two trees / mirrors | 100, 101, 572 | both trees side by side, compared pair highlighted | planned |
| 5. BFS | 102, 103, 199, 637, 117 | level boundaries, queue, next pointers | planned |
| 6. Build | 105, 106, 108, 297 | input slice used, node appearing under its parent | planned |
| 7. Other | 236, 235, 1325 | what each subtree reports upward; leaf removal cascade | planned |

Not binary-tree views (keep their own): 114 (list view), 208, 427, 261, 310, 1489.
