import { Run, nil, type Input } from "./model";
import { operations } from "./inputs";

function* queue(x: Input) {
  const r = new Run(),
    k = Number(x.k),
    returns: (boolean | number)[] = [];
  r.mode = "ring";
  for (let i = 0; i < k; i++) r.alloc("·", "Slots", "Q", (i + 1) % k);
  let head = 0,
    size = 0;
  function sync() {
    const rear = size ? (head + size - 1) % k : nil;
    r.vars = { size, k };
    r.refs = { head, rear };
    r.notes["Front → rear"] =
      Array.from({ length: size }, (_, i) => r.value((head + i) % k)).join(" → ") || "empty";
    r.notes.Returns = JSON.stringify(returns);
  }
  sync();
  yield r.step(
    4,
    [3, 4],
    "Allocate circular buffer",
    "The arrows show the next slot modulo capacity. A dot marks an unused slot.",
    { head },
    "init",
  );
  let j = 4,
    p = 4;
  for (const { op, key, text } of operations(622, x)) {
    let result: number | boolean;
    r.notes.Operation = text;
    if (op === "en" || op === "enqueue") {
      yield r.test(
        6,
        6,
        "size == k",
        size === k,
        size === k ? "A full queue rejects the write." : "Compute the write slot using head and size.",
      );
      result = size < k;
      if (result) {
        const slot = (head + size) % k;
        r.patch(slot, { value: key });
        const math = "(" + head + " + " + size + ") mod " + k + " = " + slot + ".";
        size++;
        sync();
        yield r.step(7, [7, 8], "Write " + key, math, { slot });
      }
      j = result ? 8 : 6;
      p = result ? 9 : 6;
    } else if (op === "de" || op === "dequeue") {
      yield r.test(
        11,
        11,
        "size == 0",
        size === 0,
        size === 0 ? "No item can be removed." : "Release the front slot and advance head.",
      );
      result = size > 0;
      if (result) {
        r.patch(head, { value: "·" });
        head = (head + 1) % k;
        size--;
        sync();
        yield r.step(
          12,
          [12, 13],
          "Advance head",
          "The former slot is now unused. Its stored bits no longer matter.",
          { head },
        );
      }
      j = result ? 13 : 11;
      p = result ? 14 : 11;
    } else if (op === "isempty" || op === "isfull") {
      j = p = op === "isempty" ? 17 : 18;
      result = op === "isempty" ? size === 0 : size === k;
    } else {
      j = p = op === "front" ? 15 : 16;
      result = size ? r.value(op === "front" ? head : (head + size - 1) % k) : -1;
    }
    returns.push(result);
    sync();
    yield r.step(j, p, text + " → " + result, "Record this operation’s return value.", {}, "output");
  }
  yield r.finish(j, p, returns, "Results appear in the same order as the queue operations.");
}

function* lru(x: Input) {
  const r = new Run(),
    cap = Number(x.capacity),
    map = new Map<number, number>(),
    gets: number[] = [];
  const head = r.alloc("H", "Cache", "H", nil, true),
    tail = r.alloc("T", "Cache", "T", nil, true);
  r.mode = "cache";
  r.root = head;
  r.rootName = "MRU → LRU";
  r.vars = { cap };
  r.patch(head, { next: tail, prev: nil });
  r.patch(tail, { prev: head });
  function sync() {
    r.notes.Map = Array.from(map, ([k, v]) => k + " → " + r.name(v)).join("   ") || "empty";
    r.notes.Reads = JSON.stringify(gets);
  }
  sync();
  yield r.step(
    [7, 8, 9],
    [7, 8, 9, 10],
    "Connect sentinels",
    "Head and tail mark the two ends. The newest key goes immediately after H.",
    { head, tail },
    "init",
  );
  function* remove(key: number, retire: boolean) {
    const n = map.get(key)!,
      prev = r.cells[n].prev!,
      next = r.next(n);
    map.delete(key);
    sync();
    yield r.step(27, 25, "Remove map entry", "Remove key " + key + " before unlinking its node.", { n });
    yield r.link(28, 26, prev, next, "Bypass the node going forward.");
    yield r.link(29, 27, next, prev, "Repair the backward link.", "prev");
    if (retire) r.patch(n, { retired: true });
  }
  function* insert(key: number, n: number) {
    map.set(key, n);
    sync();
    yield r.step(33, 30, "Index key " + key, "Associate this key with " + r.name(n) + ".", { n });
    const first = r.next(head);
    yield r.link(34, 31, n, first, "Point to the previous most recent node.");
    yield r.link(35, 32, first, n, "Its predecessor becomes the inserted node.", "prev");
    yield r.link(36, 33, head, n, "Place the inserted node at the front.");
    yield r.link(37, 34, n, head, "Complete the backward chain to H.", "prev", "output");
  }
  let j = 9,
    p = 10;
  for (const { op, key, value, text } of operations(146, x)) {
    r.refs = { head, tail };
    r.vars = { cap, key };
    r.notes.Operation = text;
    const node = map.get(key);
    if (op === "get") {
      yield r.test(
        13,
        13,
        "Key missing",
        node === undefined,
        node === undefined ? "A miss leaves the order unchanged." : "A hit moves the same node to the front.",
      );
      if (node !== undefined) {
        yield r.step(14, 14, "Look up node", "The map points directly to " + r.name(node) + ".", { node });
        yield* remove(key, false);
        yield* insert(key, node);
      }
      const result = node === undefined ? -1 : r.value(node);
      gets.push(result);
      sync();
      j = node === undefined ? 13 : 17;
      p = node === undefined ? 13 : 17;
      yield r.step(
        j,
        p,
        "get(" + key + ") → " + result,
        "Append this value to the read history.",
        {},
        "output",
      );
    } else {
      r.vars.value = value;
      yield r.test(
        21,
        20,
        "Key already present",
        node !== undefined,
        node === undefined ? "Check capacity before inserting." : "Remove the old entry to free its slot.",
      );
      if (node !== undefined) yield* remove(key, true);
      r.refs = { head, tail };
      yield r.test(
        22,
        21,
        "Cache full",
        map.size === cap,
        map.size === cap ? "Evict the node just before T." : "There is room for this key.",
      );
      if (map.size === cap) {
        const victim = r.cells[tail].prev!,
          evicted = r.cells[victim].key!;
        yield r.step(22, 21, "Evict key " + evicted, "This key was used least recently.", { victim });
        yield* remove(evicted, true);
      }
      r.refs = { head, tail };
      const n = r.alloc(value, "Cache", "K");
      r.patch(n, { key, prev: nil });
      yield r.step(23, 22, "Allocate entry", "Store value " + value + " under key " + key + ".", { n });
      yield* insert(key, n);
      j = 37;
      p = 34;
    }
  }
  yield r.finish(
    j,
    p,
    gets.at(-1) ?? null,
    "The result is the last get. Reads shows the full history. With no reads the result is null.",
  );
}

function* lfu(x: Input) {
  const r = new Run(),
    cap = Number(x.cap),
    map = new Map<number, number>(),
    freq = new Map<number, number>(),
    buckets = new Map<number, Set<number>>(),
    gets: number[] = [];
  let minF = 0,
    j = 6,
    p = 6;
  r.mode = "cache";
  function sync() {
    r.vars = { cap, minF };
    r.notes.Reads = JSON.stringify(gets);
    r.notes.Frequency = Array.from(map, ([key, n]) => key + " × " + freq.get(n)).join("   ") || "empty";
    r.root = buckets.get(minF)?.values().next().value ?? nil;
    r.rootName = "Min · oldest first";
  }
  function add(n: number, f: number) {
    const bucket = buckets.get(f) ?? new Set<number>();
    const last = Array.from(bucket).at(-1) ?? nil;
    if (last !== nil) r.patch(last, { next: n });
    r.patch(n, { prev: last, next: nil, lane: "Freq " + f });
    bucket.add(n);
    buckets.set(f, bucket);
    sync();
  }
  function unlink(n: number, f: number, retired: boolean) {
    const prev = r.cells[n].prev!,
      next = r.next(n);
    if (prev !== nil) r.patch(prev, { next });
    if (next !== nil) r.patch(next, { prev });
    r.patch(n, { prev: nil, next: nil, lane: "Moving", retired });
    buckets.get(f)!.delete(n);
    sync();
  }
  function* touch(n: number) {
    const f = freq.get(n)!;
    freq.set(n, f + 1);
    sync();
    yield r.step(
      24,
      [8, 9],
      "Increment frequency",
      f + " → " + (f + 1) + ". Keep the old frequency to identify its bucket.",
      { n },
    );
    unlink(n, f, false);
    yield r.step(25, 10, "Leave bucket " + f, "The other keys keep their order.");
    const advance = !buckets.get(f)!.size && f === minF;
    if (advance) minF++;
    sync();
    yield r.step(
      26,
      advance ? [11, 12] : 11,
      "Check minimum",
      advance ? "The minimum bucket is empty. Advance minF." : "The old minimum still has a key.",
    );
    add(n, f + 1);
    yield r.step(
      27,
      13,
      "Enter bucket " + (f + 1),
      "Append at the newest end of this frequency group.",
      { n },
      "output",
    );
  }
  sync();
  yield r.step(
    6,
    [3, 4, 5, 6],
    "Create frequency buckets",
    "Each row orders equally frequent keys from oldest to newest.",
    {},
    "init",
  );
  for (const { op, key, value, text } of operations(460, x)) {
    const n = map.get(key);
    r.notes.Operation = text;
    r.refs = {};
    if (op === "get") {
      yield r.test(
        8,
        15,
        "Key missing",
        n === undefined,
        n === undefined ? "A miss does not change frequency." : "Count the read as a use.",
      );
      if (n !== undefined) yield* touch(n);
      const v = n === undefined ? -1 : r.value(n);
      gets.push(v);
      sync();
      j = n === undefined ? 8 : 10;
      p = n === undefined ? 15 : 17;
      yield r.step(j, p, "get(" + key + ") → " + v, "Record the read result.", {}, "output");
      continue;
    }
    if (!cap) {
      j = 13;
      p = 19;
      yield r.step(j, p, "Capacity is zero", "Ignore the write.");
      continue;
    }
    if (n !== undefined) {
      r.patch(n, { value });
      yield r.step(14, 21, "Update key " + key, "The write also increases frequency.", { n });
      yield* touch(n);
      j = 27;
      p = 13;
      continue;
    }
    yield r.test(
      15,
      22,
      "Cache full",
      map.size === cap,
      map.size === cap ? "Evict the oldest key in the minimum bucket." : "Create an entry at frequency one.",
    );
    if (map.size === cap) {
      const victim = r.root,
        oldKey = r.cells[victim].key!;
      yield r.step(
        16,
        23,
        "Select key " + oldKey,
        "The oldest entry wins the tie at frequency " + minF + ".",
        { victim },
      );
      map.delete(oldKey);
      freq.delete(victim);
      unlink(victim, minF, true);
      r.refs = {};
      yield r.step(17, 24, "Evict key " + oldKey, "Remove the key from the bucket and the index.");
    }
    const entry = r.alloc(value, "New", "K");
    r.patch(entry, { key, prev: nil });
    map.set(key, entry);
    freq.set(entry, 1);
    sync();
    yield r.step(19, 25, "Index key " + key, "Its initial frequency is one.", { entry });
    add(entry, 1);
    yield r.step(20, 26, "Append to bucket 1", "Insert after existing keys at this frequency.", { entry });
    minF = 1;
    sync();
    j = 21;
    p = 27;
    yield r.step(j, p, "Reset minimum", "The new key guarantees minF = 1.", {}, "output");
  }
  yield r.finish(j, p, gets, "Read results include −1 for misses.");
}
export function* design(id: number, x: Input) {
  if (id === 622) yield* queue(x);
  else if (id === 146) yield* lru(x);
  else yield* lfu(x);
}
