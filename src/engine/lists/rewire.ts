import { Run, nil, type Input } from "./model";

export function* rewire(id: number, input: Input) {
  const r = new Run(),
    a = (input.values ?? input.head ?? input.nums) as number[],
    head = r.list(a);
  const k = Number(input.k);
  r.root = head;
  if (id === 141 || id === 287) {
    const duplicate = id === 287;
    if (duplicate) {
      r.mode = "index";
      r.rootName = "Index path";
      a.forEach((v, i) => r.patch(i, { next: v }));
    } else if (head !== nil) r.patch(a.length - 1, { next: Number(input.pos) });
    let slow = duplicate ? r.next(head) : head,
      fast = duplicate ? r.next(slow) : head;
    yield r.step(
      3,
      3,
      "Start Floyd’s walk",
      duplicate
        ? "Each value is the index to visit next. Start one and two hops from index 0."
        : "Start both pointers at the head. Only compare after moving.",
      { slow },
      "init",
    );
    yield r.step(
      duplicate ? 3 : 4,
      duplicate ? 3 : 4,
      "Set fast",
      duplicate ? "The second pointer starts two hops from index 0." : "Fast needs two links for each round.",
      { fast },
    );
    while (true) {
      const more = duplicate ? slow !== fast : fast !== nil && r.next(fast) !== nil;
      yield r.test(
        duplicate ? 4 : 5,
        duplicate ? 4 : 5,
        duplicate ? "slow ≠ fast" : "fast and fast.next exist",
        more,
        more
          ? "Advance one pointer once and the other twice."
          : duplicate
            ? "The walkers met inside the cycle."
            : "Fast reached the end. There is no cycle.",
      );
      if (!more) break;
      slow = r.next(slow);
      yield r.step(
        duplicate ? 5 : 6,
        duplicate ? 5 : 6,
        "Move slow",
        "One hop reaches " + r.describe(slow) + ".",
        { slow },
      );
      const via = r.next(fast);
      fast = r.next(via);
      yield r.step(
        duplicate ? 6 : 7,
        duplicate ? 6 : 7,
        "Move fast",
        "Two hops via " + r.name(via) + " reach " + r.name(fast) + ".",
        { fast },
      );
      if (!duplicate) {
        yield r.test(
          8,
          8,
          "slow == fast",
          slow === fast,
          slow === fast
            ? "Both references identify the same node."
            : "The node IDs differ, even if their values match.",
        );
        if (slow === fast) {
          yield r.finish(9, 9, true, "The pointers meet at " + r.name(slow) + ".");
          return;
        }
      }
    }
    if (!duplicate) {
      yield r.finish(12, 10, false, "A null link terminates the walk.");
      return;
    }
    slow = 0;
    yield r.step(8, 7, "Reset slow", "Keep fast at the meeting point and restart slow at index 0.", { slow });
    while (slow !== fast) {
      yield r.test(9, 8, "slow ≠ fast", true, "Move both pointers one hop toward the entry.");
      slow = r.next(slow);
      yield r.step(10, 9, "Advance slow", "Follow the value as an index.", { slow });
      fast = r.next(fast);
      yield r.step(11, 10, "Advance fast", "Follow one edge from the other pointer.", { fast });
    }
    yield r.test(9, 8, "slow ≠ fast", false, "Both pointers have reached the same index.");
    yield r.finish(13, 11, slow, "The index of the cycle entry is the repeated number.");
    return;
  }
  if (id === 206) {
    let prev = nil,
      cur = head;
    r.rootName = "Reversed";
    r.root = prev;
    yield r.step(
      3,
      3,
      "Start reversal",
      "The reversed prefix is empty. Keep cur at the first unprocessed node.",
      { prev, cur },
      "init",
    );
    while (cur !== nil) {
      yield r.test(4, 4, "cur exists", true, "Reverse one link while keeping the remaining list reachable.");
      const nxt = r.next(cur);
      yield r.step(5, 5, "Save the suffix", "Keep " + r.name(nxt) + " safe before replacing cur.next.", {
        nxt,
      });
      yield r.link(6, 6, cur, prev, "Point the current node back toward the reversed prefix.");
      prev = cur;
      r.root = prev;
      yield r.step(
        7,
        7,
        "Grow the prefix",
        "The current node becomes the new front of the reversed list.",
        { prev },
        "output",
      );
      cur = nxt;
      yield r.step(8, 8, "Resume from nxt", "Continue at the saved suffix.", { cur });
    }
    yield r.test(4, 4, "cur exists", false, "Every node is now in the reversed prefix.");
    yield r.result(10, 9, prev, "Return prev. The original head is now the tail for a nonempty list.");
    return;
  }
  if (id === 143) {
    if (head === nil) {
      yield r.result(3, 3, nil, "An empty list requires no changes.");
      return;
    }
    let s = head,
      f = head;
    yield r.step(
      4,
      4,
      "Find the midpoint",
      "The first half keeps the middle node for odd lengths.",
      { s, f },
      "init",
    );
    while (true) {
      const more = r.next(f) !== nil && r.next(r.next(f)) !== nil;
      yield r.test(
        5,
        5,
        "Two more hops available",
        more,
        more ? "The second half has room to grow." : "Slow is at the end of the first half.",
      );
      if (!more) break;
      s = r.next(s);
      f = r.next(r.next(f));
      yield r.step(5, 6, "Move 1 and 2 steps", "Keep the two-to-one gap until fast cannot advance twice.", {
        s,
        f,
      });
    }
    let prev = nil,
      cur = r.next(s);
    yield r.step(6, 7, "Save the second half", "Start a separate reversed suffix at null.", { prev, cur });
    yield r.link(6, 8, s, nil, "End the first half here so weaving cannot produce a cycle.");
    while (true) {
      yield r.test(
        7,
        9,
        "cur exists",
        cur !== nil,
        cur === nil ? "The second half is fully reversed." : "Reverse another suffix node.",
      );
      if (cur === nil) break;
      const n = r.next(cur);
      yield r.step(7, 9, "Save next", "Keep the rest of the second half reachable.", { n });
      yield r.link(7, 10, cur, prev, "Reverse this link in the second half.");
      prev = cur;
      cur = n;
      yield r.step(7, 10, "Advance", "Grow the reversed half by one node.", { prev, cur });
    }
    let first = head,
      b = prev;
    r.refs = {};
    yield r.step(8, 11, "Start weaving", "Take one node from each half in turn.", { a: first, b });
    while (true) {
      yield r.test(
        9,
        12,
        "b exists",
        b !== nil,
        b === nil ? "No nodes remain to weave." : "Interleave another pair.",
      );
      if (b === nil) break;
      const n1 = r.next(first),
        n2 = r.next(b);
      yield r.step(10, 13, "Save both tails", "Preserve both remaining chains before changing either link.", {
        n1,
        n2,
      });
      yield r.link(11, 14, first, b, "Place the next end node after the current front node.");
      yield r.link(11, 14, b, n1, "Reconnect the remainder of the first half.", "next", "output");
      first = n1;
      b = n2;
      yield r.step(12, 15, "Advance both lists", "Use the saved successors for the next pair.", {
        a: first,
        b,
      });
    }
    yield r.result(
      9,
      12,
      head,
      "The second half is exhausted. Read the modified list from the original head.",
    );
    return;
  }
  if (id === 61) {
    r.vars = { k };
    const stop = a.length < 2 || k === 0;
    yield r.test(
      3,
      3,
      "Empty, single, or k = 0",
      stop,
      stop ? "No rotation is necessary." : "Find the tail and list length.",
    );
    if (stop) {
      yield r.result(3, 3, head);
      return;
    }
    let tail = head,
      len = 1;
    r.vars.len = len;
    yield r.step([4, 5], 4, "Start at the head", "Count this node once.", { tail });
    while (r.next(tail) !== nil) {
      tail = r.next(tail);
      r.vars.len = ++len;
      yield r.step(6, 5, "Find tail", "Count " + len + " nodes so far.", { tail });
    }
    const offset = k % len;
    r.vars.k = offset;
    yield r.step(
      7,
      6,
      "Reduce k",
      k + " mod " + len + " = " + offset + ". Complete rotations change nothing.",
    );
    if (!offset) {
      yield r.result(8, 7, head, "The list is already in its final order.");
      return;
    }
    yield r.link(9, 8, tail, head, "Join tail to head temporarily. The loop is intentional.");
    for (let i = 0; i < len - offset; i++) {
      tail = r.next(tail);
      yield r.step(
        10,
        9,
        "Walk the ring",
        String(i + 1) + " of " + (len - offset) + " hops to the new tail.",
        { tail },
      );
    }
    const newHead = r.next(tail);
    yield r.step(11, 10, "Remember the new head", "The node after the cut must remain reachable.", {
      newHead,
    });
    yield r.link(12, 11, tail, nil, "Break the ring at the new tail.", "next", "output");
    yield r.result(13, 12, newHead);
    return;
  }
  if (id === 2807) {
    let cur = head;
    yield r.step(
      3,
      3,
      "Start at head",
      "Visit only original pairs, skipping every new node.",
      { cur },
      "init",
    );
    while (cur !== nil && r.next(cur) !== nil) {
      const next = r.next(cur);
      let x = r.value(cur),
        y = r.value(next);
      while (y) {
        r.vars = { a: x, b: y, remainder: x % y };
        yield r.step(
          11,
          5,
          "Euclidean step",
          x + " mod " + y + " = " + (x % y) + ". Use the remainder for the next pair.",
        );
        [x, y] = [y, x % y];
      }
      r.vars = { gcd: x };
      const g = r.alloc(x, "Inserted", "G", next);
      yield r.step(5, 5, "Create GCD node", "The new node already points to the original successor.", { g });
      yield r.link(6, 6, cur, g, "Insert " + x + " between the original neighbors.", "next", "output");
      cur = r.next(g);
      yield r.step(7, 7, "Skip the inserted node", "Resume at the next original node.", { cur });
    }
    yield r.result(9, 8, head);
    return;
  }
  const d = r.alloc("D", "List", "D", head, true);
  r.root = d;
  r.rootName = "From dummy";
  if (id === 19) {
    let slow = d,
      fast = d;
    const n = Number(input.n);
    r.vars = { n };
    yield r.step(
      3,
      3,
      "Create dummy",
      "A sentinel makes removing the first node work like any other removal.",
      { slow, fast },
      "init",
    );
    for (let i = 0; i < n; i++) {
      fast = r.next(fast);
      r.vars.gap = i + 1;
      yield r.step(4, 4, "Open gap", "Advance fast " + (i + 1) + " of " + n + " links.", { fast });
    }
    while (true) {
      const more = r.next(fast) !== nil;
      yield r.test(
        5,
        5,
        "fast.next exists",
        more,
        more ? "Slide the window one step." : "Slow is now before the node to remove.",
      );
      if (!more) break;
      slow = r.next(slow);
      fast = r.next(fast);
      yield r.step(5, 5, "Slide both pointers", "Preserve the gap of " + n + " nodes.", { slow, fast });
    }
    const victim = r.next(slow);
    yield r.link(
      6,
      6,
      slow,
      r.next(victim),
      "Bypass " + r.describe(victim) + ". Slow is immediately before it.",
      "next",
      "output",
    );
    yield r.result(7, 7, r.next(d), "Return dummy.next. The bypassed node is outside the result.");
    return;
  }
  if (id === 82) {
    let prev = d,
      cur = head;
    yield r.step(3, 3, "Create dummy", "Keep prev at the last accepted node.", { prev, head: cur }, "init");
    const same = () => r.next(cur) !== nil && r.value(cur) === r.value(r.next(cur));
    while (cur !== nil) {
      const duplicate = same();
      yield r.test(
        5,
        5,
        "Equal neighbors",
        duplicate,
        duplicate
          ? "Skip this entire value, including its first occurrence."
          : "This node is unique in the sorted list.",
      );
      if (duplicate) {
        while (same()) {
          cur = r.next(cur);
          yield r.step(
            6,
            7,
            "Scan equal run",
            "Advance to another " + r.value(cur) + " without moving prev.",
            { head: cur },
          );
        }
        yield r.link(
          7,
          8,
          prev,
          r.next(cur),
          "Bypass every occurrence of " + r.value(cur) + ".",
          "next",
          "output",
        );
      } else {
        prev = r.next(prev);
        yield r.step(
          8,
          10,
          "Keep unique node",
          "Extend the confirmed prefix to " + r.name(prev) + ".",
          { prev },
          "output",
        );
      }
      cur = r.next(cur);
      yield r.step(9, 11, "Next run", "Continue with the first unclassified node.", { head: cur });
    }
    yield r.result(11, 12, r.next(d));
    return;
  }
  if (id === 92) {
    let prev = d;
    const left = Number(input.left),
      right = Number(input.right);
    r.vars = { left, right };
    yield r.step(3, [3, 4], "Create dummy", "Find the predecessor of the interval.", { prev }, "init");
    for (let i = 1; i < left; i++) {
      prev = r.next(prev);
      yield r.step(4, 5, "Advance prev", "Walk to the position just before left.", { prev });
    }
    const cur = r.next(prev);
    yield r.step(5, 6, "Fix the interval tail", "The original first node of the interval will end up last.", {
      cur,
    });
    for (let i = 0; i < right - left; i++) {
      const nxt = r.next(cur);
      r.vars.round = i + 1;
      yield r.step(
        7,
        8,
        "Save the node to move",
        "Move " + r.describe(nxt) + " to the front of the interval.",
        { nxt },
      );
      yield r.link(8, 9, cur, r.next(nxt), "Detach the saved node by bypassing it.");
      yield r.link(9, 10, nxt, r.next(prev), "Point the saved node at the old interval front.");
      yield r.link(10, 11, prev, nxt, "Attach the new front to the predecessor.", "next", "output");
    }
    yield r.result(12, 12, r.next(d));
    return;
  }
  if (id !== 25) throw Error("Unknown linked-list algorithm");
  let groupPrev = d;
  r.vars = { k };
  yield r.step(3, 3, "Create dummy", "Start before the first group.", { groupPrev }, "init");
  while (true) {
    let kth = groupPrev;
    r.refs = { groupPrev };
    r.vars.count = 0;
    yield r.step(5, 5, "Check the next group", "Look ahead before changing any links.", { kth });
    for (let i = 0; i < k && kth !== nil; i++) {
      kth = r.next(kth);
      r.vars.count = i + 1;
      yield r.step(
        6,
        7,
        "Look ahead",
        kth === nil
          ? "Reached null before collecting a complete group."
          : "Found node " + (i + 1) + " of " + k + ".",
        { kth },
      );
    }
    yield r.test(
      7,
      8,
      "kth is null",
      kth === nil,
      kth === nil
        ? "Keep the remaining nodes in their original order."
        : "This group has exactly k available nodes.",
    );
    if (kth === nil) break;
    const groupNext = r.next(kth);
    let prev = groupNext,
      cur = r.next(groupPrev);
    yield r.step(
      8,
      [9, 10],
      "Remember both boundaries",
      "Initialize prev to the untouched suffix, so the new tail links to it.",
      { groupNext, prev, cur },
    );
    while (true) {
      yield r.test(
        9,
        11,
        "cur ≠ groupNext",
        cur !== groupNext,
        cur === groupNext
          ? "The group is reversed. Reconnect its front."
          : "Reverse one more node in this group.",
      );
      if (cur === groupNext) break;
      const nxt = r.next(cur);
      yield r.step(10, 12, "Save next", "Preserve the next node before changing the link.", { nxt });
      yield r.link(11, 13, cur, prev, "Reverse one link inside this group.");
      prev = cur;
      cur = nxt;
      yield r.step(11, 13, "Advance prev and cur", "Continue with the saved node.", { prev, cur });
    }
    const tmp = r.next(groupPrev);
    yield r.step(13, 14, "Save new tail", "The old first node is now the tail of this group.", { tmp });
    yield r.link(
      14,
      15,
      groupPrev,
      kth,
      "Reconnect the reversed group to the preceding chain.",
      "next",
      "output",
    );
    groupPrev = tmp;
    yield r.step(14, 15, "Advance group boundary", "Start the next check at the new tail.", { groupPrev });
  }
  yield r.result(16, 8, r.next(d));
}
