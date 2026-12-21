import { Run, nil, type Input } from "./model";
import type { SimulationStep } from "../types";

function* combine(r: Run, a: number, b: number, sort = false) {
  const d = r.alloc("D", sort ? "List" : "List A", "D", nil, true);
  let tail = d;
  r.root = d;
  r.rootName = "From dummy";
  r.refs = {};
  yield r.step(
    sort ? 14 : 3,
    sort ? 11 : 3,
    "Start a merged chain",
    "Reuse nodes from the two lists. The dummy only anchors the first link.",
    sort ? { a, b, tail } : { l1: a, l2: b, tail },
    "init",
  );
  while (true) {
    const both = a !== nil && b !== nil;
    yield r.test(
      sort ? 15 : 4,
      sort ? 12 : 4,
      "Both heads exist",
      both,
      both
        ? "Compare only the first remaining node on each side."
        : "One remaining chain can be attached in a single write.",
    );
    if (!both) break;
    const left = sort ? r.value(a) < r.value(b) : r.value(a) <= r.value(b);
    yield r.test(
      sort ? 16 : 5,
      sort ? 13 : 5,
      r.value(a) + (sort ? " < " : " ≤ ") + r.value(b),
      left,
      "Take " + r.describe(left ? a : b) + " from the " + (left ? "left" : "right") + " chain.",
    );
    const j = sort ? (left ? 16 : 17) : left ? 6 : 9,
      p = sort ? (left ? 13 : 14) : left ? 6 : 9;
    yield r.link(
      j,
      p,
      tail,
      left ? a : b,
      "Reuse the chosen node. Its old suffix is still attached.",
      "next",
      "output",
    );
    if (left) a = r.next(a);
    else b = r.next(b);
    yield r.step(
      sort ? j : j + 1,
      sort ? p : p + 1,
      "Advance the chosen side",
      "Leave the other candidate in place.",
      left ? (sort ? { a } : { l1: a }) : sort ? { b } : { l2: b },
    );
    tail = r.next(tail);
    yield r.step(
      sort ? 18 : 12,
      sort ? 15 : 11,
      "Move tail",
      "The prefix through " + r.name(tail) + " is sorted.",
      { tail },
    );
  }
  yield r.link(
    sort ? 20 : 14,
    sort ? 16 : 12,
    tail,
    a === nil ? b : a,
    "Append the remaining suffix without copying its nodes.",
    "next",
    "output",
  );
  const first = r.next(d);
  if (sort) {
    yield r.step(21, 17, "Return merged head", "Pass " + r.name(first) + " back to the calling frame.", {
      merged: first,
    });
    r.patch(d, { retired: true });
  }
  return first;
}

function* sortList(r: Run, head: number, depth = 0): Generator<SimulationStep, number> {
  r.refs = {};
  r.vars = { depth };
  r.root = head;
  r.rootName = "Sublist";
  const base = head === nil || r.next(head) === nil;
  yield r.step(
    3,
    3,
    base ? "Base case" : "Sort " + r.name(head),
    base
      ? "A list of at most one node is already sorted."
      : "Split the chain, sort each half, then merge them.",
    { head },
  );
  if (base) return head;
  let slow = head,
    fast = r.next(head);
  yield r.step(4, 4, "Find the split", "Starting fast one step ahead keeps both halves nonempty.", {
    slow,
    fast,
  });
  while (true) {
    const canMove = fast !== nil && r.next(fast) !== nil;
    yield r.test(
      5,
      5,
      "fast and fast.next exist",
      canMove,
      canMove ? "There is room for another pair of hops." : "Slow marks the end of the left half.",
    );
    if (!canMove) break;
    slow = r.next(slow);
    fast = r.next(r.next(fast));
    yield r.step([6, 7], 6, "Move both pointers", "Slow advances one hop while fast advances two.", {
      slow,
      fast,
    });
  }
  const mid = r.next(slow);
  yield r.step(9, 7, "Save right half", "Keep " + r.name(mid) + " before cutting the link.", { mid });
  yield r.link(10, 8, slow, nil, "The left half now ends at " + r.name(slow) + ".");
  yield r.step(11, 9, "Sort left", "Keep the right half for the next recursive call.");
  const a = yield* sortList(r, head, depth + 1);
  r.vars = { depth };
  r.refs = {};
  r.root = mid;
  yield r.step(11, 9, "Sort right", "The sorted left half starts at " + r.name(a) + ".", { a, mid });
  const b = yield* sortList(r, mid, depth + 1);
  r.vars = { depth };
  return yield* combine(r, a, b, true);
}

function* heapMerge(r: Run, lists: number[][]) {
  const owner: number[] = [],
    heap: number[] = [];
  const heads = lists.map((list, i) => {
    const node = r.list(list, "List " + (i + 1), "L" + (i + 1) + ".");
    for (let n = node; n !== nil; n = r.next(n)) owner[n] = i;
    return node;
  });
  function before(a: number, b: number) {
    return r.value(a) === r.value(b) ? owner[a] < owner[b] : r.value(a) < r.value(b);
  }
  function show() {
    r.notes["Min heap"] = heap.map((n) => r.describe(n)).join("   ") || "empty";
  }
  function push(n: number) {
    let i = heap.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!before(n, heap[parent])) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = n;
    show();
  }
  function pop() {
    const min = heap[0],
      last = heap.pop()!;
    if (heap.length) {
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let child = i * 2 + 1;
        if (child + 1 < heap.length && before(heap[child + 1], heap[child])) child++;
        if (!before(heap[child], last)) break;
        heap[i] = heap[child];
        i = child;
      }
      heap[i] = last;
    }
    show();
    return min;
  }
  show();
  yield r.step(
    3,
    3,
    "Create min heap",
    "Order candidates by value and use the list index to break ties.",
    {},
    "init",
  );
  for (const node of heads) {
    if (node !== nil) push(node);
    yield r.step(
      4,
      [4, 5],
      node === nil ? "Skip empty list" : "Offer head",
      "Keep one candidate per nonempty list.",
      { node },
    );
  }
  const dummy = r.alloc("D", r.cells[0]?.lane ?? "Merge", "D", nil, true);
  let tail = dummy;
  r.root = dummy;
  r.rootName = "From dummy";
  r.refs = {};
  yield r.step(5, 6, "Create dummy", "The first extracted node will become the head.", { tail });
  while (heap.length) {
    yield r.test(6, 7, "Heap has candidates", true, "The smallest remaining value is at the heap root.");
    const cur = pop();
    yield r.step(7, 8, "Extract minimum", "Remove " + r.describe(cur) + " from the heap.", { cur });
    yield r.link(8, 9, tail, cur, "Attach this node to the result prefix.", "next", "output");
    tail = cur;
    yield r.step(9, 9, "Advance tail", "The selected node is now the end of the sorted prefix.", { tail });
    const n = r.next(cur);
    if (n !== nil) push(n);
    yield r.step(
      10,
      n === nil ? 10 : [10, 11],
      n === nil ? "List exhausted" : "Offer successor",
      n === nil
        ? "There is no replacement candidate."
        : "Only the selected list advances. Offer " + r.describe(n) + ".",
    );
  }
  yield r.test(6, 7, "Heap has candidates", false, "Every list has been exhausted.");
  yield r.result(12, 12, r.next(dummy));
}

function* flatten(r: Run, tree: (number | null)[]) {
  r.mode = "tree";
  r.rootName = "Right spine";
  const make = (v: number | null | undefined) => {
    if (v == null) return nil;
    const i = r.alloc(v, "Tree", "T");
    r.patch(i, { left: nil });
    return i;
  };
  const root = make(tree[0]);
  for (let i = 0, j = 1; i < r.cells.length && j < tree.length; i++)
    r.patch(i, { left: make(tree[j++]), next: make(tree[j++]) });
  r.root = root;
  let cur = root;
  yield r.step(3, 3, "Start at root", "The solid edge is right. The dashed edge is left.", { cur }, "init");
  while (cur !== nil) {
    const left = r.cells[cur].left!;
    yield r.test(
      5,
      5,
      "Left child exists",
      left !== nil,
      left === nil
        ? "Continue along the right spine."
        : "Splice the left subtree before the current right subtree.",
    );
    if (left !== nil) {
      let prev = left;
      yield r.step(6, 6, "Find predecessor", "Start at the left child.", { prev });
      while (r.next(prev) !== nil) {
        prev = r.next(prev);
        yield r.step(7, 7, "Follow right", "Find the last available right link in this subtree.", { prev });
      }
      yield r.link(8, 8, prev, r.next(cur), "Preserve the right subtree after the left subtree.");
      yield r.link(9, 9, cur, left, "Move the left subtree onto the right spine.");
      yield r.link(10, 10, cur, nil, "Clear the old left child reference.", "left", "output");
    }
    cur = r.next(cur);
    r.refs = {};
    yield r.step(12, 11, "Advance right", "Follow the updated right link.", { cur });
  }
  yield r.result(4, 4, root, "Read the mutated right spine in preorder. All left links are null.");
}

function* clone(r: Run, input: Input) {
  const head = r.list(input.values as number[], "Original", "N"),
    targets = input.random as (number | null)[] | undefined;
  r.root = head;
  for (const n of r.cells) r.patch(n.id, { random: targets?.[n.id] ?? nil });
  if (head === nil) {
    yield r.result(3, 3, nil);
    return;
  }
  const copies = new Map<number, number>([[nil, nil]]);
  yield r.step(
    4,
    4,
    "Create identity map",
    "Each original gets exactly one new node, even when values repeat.",
    {},
    "init",
  );
  for (let cur = head; cur !== nil; cur = r.next(cur)) {
    const copy = r.alloc(r.value(cur), "Copy", "C");
    r.patch(copy, { random: nil });
    copies.set(cur, copy);
    r.notes.Copies = Array.from(copies)
      .slice(1)
      .map(([a, b]) => r.name(a) + " → " + r.name(b))
      .join("   ");
    yield r.step(
      5,
      [5, 6, 7],
      "Pass 1 · Allocate",
      "Copy the value of " + r.name(cur) + ". Both new links start at null.",
      { cur, copy },
    );
  }
  for (let cur = head; cur !== nil; cur = r.next(cur)) {
    const copy = copies.get(cur)!;
    yield r.step(
      6,
      cur === head ? [8, 9] : [12, 9],
      "Pass 2 · Look up copy",
      "Translate both original targets through the map.",
      { cur, copy },
    );
    yield r.link(7, 10, copy, copies.get(r.next(cur))!, "Use the copy of the original successor.");
    yield r.link(
      8,
      11,
      copy,
      copies.get(r.cells[cur].random!)!,
      "The random link also stays inside the copy.",
      "random",
      "output",
    );
  }
  r.refs = {};
  yield r.step(6, [12, 9], "Finish the second pass", "All copy links have been assigned.", { cur: nil });
  const first = copies.get(head)!;
  if (!targets) {
    yield r.result(10, 13, first);
    return;
  }
  r.root = first;
  r.rootName = "Copy";
  const order = r.walk(first),
    positions = new Map(order.map((v, i) => [v, i]));
  yield r.finish(
    10,
    13,
    order.map((i) => [r.value(i), positions.get(r.cells[i].random!) ?? null]),
    "Each pair holds the copied value and the zero-based index of its random target.",
  );
}

export function* merge(id: number, input: Input) {
  const r = new Run();
  if (id === 23) {
    yield* heapMerge(r, input.lists as number[][]);
    return;
  }
  if (id === 114) {
    yield* flatten(r, input.tree as (number | null)[]);
    return;
  }
  if (id === 138) {
    yield* clone(r, input);
    return;
  }
  if (id === 148) {
    const head = r.list(input.values as number[]);
    const first = yield* sortList(r, head);
    r.refs = {};
    r.vars = {};
    yield r.result(r.cells.length < 2 ? 3 : 11, r.cells.length < 2 ? 3 : 9, first);
    return;
  }
  if (id === 86) {
    const x = Number(input.x);
    let cur = r.list(input.values as number[]);
    r.vars = { x };
    const small = r.alloc("S", "List", "S", nil, true);
    let s = small;
    r.root = small;
    r.rootName = "From small";
    yield r.step(3, 3, "Start smaller chain", "Keep a tail for values below " + x + ".", { s, cur }, "init");
    const large = r.alloc("G", "List", "G", nil, true);
    let g = large;
    yield r.step(4, 4, "Start other chain", "Equal values go into the second chain.", { g });
    while (cur !== nil) {
      yield r.test(5, 6, "cur exists", true, "Choose the partition for " + r.describe(cur) + ".");
      const less = r.value(cur) < x;
      yield r.test(6, 7, r.value(cur) + " < " + x, less, "Append this node in encounter order.");
      yield r.link(
        less ? 6 : 7,
        less ? 7 : 8,
        less ? s : g,
        cur,
        less ? "Append to the smaller chain." : "Append to the greater-or-equal chain.",
      );
      if (less) s = cur;
      else g = cur;
      yield r.step(
        less ? 6 : 7,
        less ? 7 : 8,
        "Advance tail",
        "Only the chosen chain grows.",
        less ? { s } : { g },
      );
      cur = r.next(cur);
      yield r.step(5, 9, "Read next node", "Follow the original successor.", { cur });
    }
    yield r.test(5, 6, "cur exists", false, "Both partition tails are ready.");
    yield r.link(9, 10, g, nil, "End the second chain before joining. An old link could create a cycle.");
    yield r.link(
      10,
      11,
      s,
      r.next(large),
      "Connect both partitions in their original relative order.",
      "next",
      "output",
    );
    yield r.result(11, 12, r.next(small));
    return;
  }
  let l1 = r.list(input.l1 as number[], "List A", "A"),
    l2 = r.list(input.l2 as number[], "List B", "B");
  if (id === 21) {
    const first = yield* combine(r, l1, l2);
    yield r.result(15, 13, first);
    return;
  }
  const dummy = r.alloc("D", "Sum", "D", nil, true);
  let cur = dummy,
    carry = 0;
  r.root = dummy;
  r.rootName = "Sum";
  yield r.step(3, 3, "Start sum", "Both lists store the units digit first.", { cur, l1, l2 }, "init");
  r.vars = { carry };
  yield r.step(4, 4, "Clear carry", "There is no carry into the first column.");
  while (true) {
    const more = l1 !== nil || l2 !== nil || carry !== 0;
    yield r.test(
      5,
      5,
      "Digit or carry remains",
      more,
      more ? "Process one decimal column." : "Both inputs and the final carry are exhausted.",
    );
    if (!more) break;
    let sum = carry;
    r.vars = { sum, carry };
    yield r.step(6, 6, "Start column", "Bring " + carry + " forward from the previous column.");
    yield r.test(
      7,
      7,
      "A has a digit",
      l1 !== nil,
      l1 === nil ? "A contributes zero." : "Read " + r.describe(l1) + ".",
    );
    if (l1 !== nil) {
      sum += r.value(l1);
      r.vars.sum = sum;
      l1 = r.next(l1);
      yield r.step(7, [7, 8], "Add A", "Take one digit from A. The running sum is " + sum + ".", { l1 });
    }
    yield r.test(
      8,
      9,
      "B has a digit",
      l2 !== nil,
      l2 === nil ? "B contributes zero." : "Read " + r.describe(l2) + ".",
    );
    if (l2 !== nil) {
      sum += r.value(l2);
      r.vars.sum = sum;
      l2 = r.next(l2);
      yield r.step(8, [9, 10], "Add B", "Take one digit from B. The running sum is " + sum + ".", { l2 });
    }
    carry = Math.floor(sum / 10);
    r.vars = { sum, carry, digit: sum % 10 };
    yield r.step(9, 11, "Split digit and carry", sum + " = " + carry + " × 10 + " + (sum % 10) + ".");
    const digit = r.alloc(sum % 10, "Sum", "R");
    yield r.link(10, 12, cur, digit, "Append the units digit, including any final carry.", "next", "output");
    cur = digit;
    yield r.step(11, 13, "Move result tail", "Prepare for the next column.", { cur });
  }
  yield r.result(13, 14, r.next(dummy));
}
