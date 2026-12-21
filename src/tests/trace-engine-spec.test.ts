import { describe, expect, it, vi, afterEach } from "vitest";
import {
  Player,
  Replay,
  traceEvent,
  type Snapshot,
  type TraceEvent,
  type View,
} from "@/engine/core/TraceEngine";
import {
  classifyStepKind,
  findNextDecision,
  findNextInView,
  findNextOutput,
  findPrevInView,
  findStepOut,
  findStepOver,
  isVisibleInView,
} from "@/engine/core/stepViewFilter";
import { loadProblem } from "@/problems/registry";

/** Controllable clock & queued timer harness — keeps cancelled callbacks queued. */
function makeFakeClock() {
  let now = 0;
  const queue: (() => void)[] = [];

  vi.spyOn(globalThis, "setTimeout").mockImplementation(((cb: () => void) => {
    queue.push(cb);
    return queue.length as unknown as ReturnType<typeof setTimeout>;
  }) as typeof setTimeout);
  vi.spyOn(globalThis, "clearTimeout").mockImplementation(() => {});
  vi.spyOn(performance, "now").mockImplementation(() => (now += 4));

  return {
    tick() {
      expect(queue.length).toBeGreaterThan(0);
      queue.shift()!();
    },
    drain() {
      let guard = 1000;
      while (queue.length > 0) {
        expect(--guard).toBeGreaterThan(0);
        queue.shift()!();
      }
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

function* longRun() {
  yield traceEvent("init", "begin", "init", { i: 0 });
  for (let i = 1; i <= 15; i++) {
    yield traceEvent("write", "move", `i=${i}`, { i });
  }
  yield traceEvent("finish", "result", "done", { final: 15 });
}

/** Reference #239 Sliding Window Maximum generator with target slot metadata. */
function* traceWindowMax(nums: number[], k: number): Generator<TraceEvent, void, unknown> {
  const dq: number[] = [];
  const res: number[] = [];
  yield traceEvent("init", "init", "Initialize empty deque and output", {
    deque: [],
    res: [],
    idx: 0,
  });

  for (let r = 0; r < nums.length; r++) {
    yield traceEvent("read", "loop", `Visit r=${r} (nums[r]=${nums[r]})`);

    while (dq.length > 0 && nums[dq[dq.length - 1]] < nums[r]) {
      const back = dq[dq.length - 1];
      yield traceEvent(
        "test",
        "pop-test",
        `nums[${back}]=${nums[back]} < nums[${r}]=${nums[r]} → pop back`
      );
      dq.pop();
      yield traceEvent("undo", "pop", `Popped index ${back}`, { deque: [...dq] });
    }

    dq.push(r);
    yield traceEvent("write", "push", `Push index ${r} (value ${nums[r]})`, {
      deque: [...dq],
    });

    if (dq[0] <= r - k) {
      const expired = dq[0];
      dq.shift();
      yield traceEvent("undo", "expire", `Remove expired front index ${expired}`, {
        deque: [...dq],
      });
    }

    if (r >= k - 1) {
      const slot = res.length;
      const maxVal = nums[dq[0]];
      res.push(maxVal);
      yield traceEvent(
        "output",
        "emit",
        `Emit window max ${maxVal} at slot ${slot}`,
        { res: [...res], idx: res.length },
        0,
        { field: "res", slot }
      );
    }
  }

  yield traceEvent("finish", "return", `Return ${res.length} window maximums`, {
    final: [...res],
  });
}

/** Reference #77 Combinations generator with frame IDs and separate undo. */
function* traceCombinations(n: number, k: number): Generator<TraceEvent, void, unknown> {
  const path: number[] = [];
  const ans: number[][] = [];
  let nextFrame = 1;

  yield traceEvent("init", "init", "Initialize path=[] and ans=[]", { path: [], ans: [] }, 0);

  function* dfs(start: number, parentFrame: number): Generator<TraceEvent, void, unknown> {
    const f = nextFrame++;
    yield traceEvent("call", "dfs", `dfs(start=${start})`, {}, f);

    if (path.length === k) {
      const slot = ans.length;
      ans.push([...path]);
      yield traceEvent(
        "output",
        "save",
        `Save combination [${path.join(",")}]`,
        { ans: ans.map((a) => [...a]) },
        f,
        { field: "ans", slot }
      );
      yield traceEvent("return", "base-ret", "Base case return", {}, f);
      return;
    }

    for (let i = start; i <= n; i++) {
      yield traceEvent("test", "loop-check", `i=${i} <= n=${n}`, {}, f);
      path.push(i);
      yield traceEvent("write", "choose", `Choose ${i}`, { path: [...path] }, f);
      yield* dfs(i + 1, f);
      path.pop();
      yield traceEvent("undo", "unchoose", `Undo ${i}`, { path: [...path] }, f);
    }

    yield traceEvent("return", "ret", `Return to frame ${parentFrame}`, {}, f);
  }

  yield* dfs(1, 0);
  yield traceEvent("finish", "return", "Return all combinations", {
    final: ans.map((a) => [...a]),
  });
}

describe("Trace Engine v2 • P0 defects & scheduler invariants", () => {
  it("P0: pause inside a hidden span keeps cursor on the last published frame", () => {
    const clock = makeFakeClock();
    const run = new Replay(longRun());
    const p = new Player();
    const frames: Snapshot[] = [];

    run.next();
    p.play(run, "output", 0, (s) => frames.push(s));
    clock.tick(); // advances private scan inside hidden span, yields
    p.pause();
    clock.drain(); // queued stale callbacks must not publish

    expect(frames.length).toBe(0);
    expect(run.cursor).toBe(1);
    expect(run.state.i).toBe(0);
    expect(() => run.seek(2)).toThrow(/unknown/i);

    run.next("full");
    expect(run.state.i).toBe(1);
    p.play(run, "output", 0, (s) => frames.push(s));
    clock.drain();
    expect(frames.map((s) => s.cursor)).toEqual([17]);
  });

  it("P0: render snapshots remain distinct, frozen, and unchanged after rewind", () => {
    const clock = makeFakeClock();
    const r = new Replay(longRun());
    const p = new Player();
    const frames: Snapshot[] = [];

    p.play(r, "essential", 0, (f) => frames.push(f));
    clock.drain();

    expect(frames[0].cursor).toBe(1);
    expect(frames[0].state.i).toBe(0);
    expect(frames.at(-1)?.cursor).toBe(17);
    expect(Object.isFrozen(frames[0])).toBe(true);

    r.seek(0);
    expect(frames.at(-1)?.state.final).toBe(15);
    expect(frames[0].runId).toBe(r.runId);
  });

  it("P0: test and read events cannot mutate algorithm memory", () => {
    function* badTest() {
      yield traceEvent("init", "init", "", { r: 2 });
      yield traceEvent("test", "compare", "13 > 9", { r: 1 });
      yield traceEvent("finish", "done", "", { final: 1 });
    }
    const r1 = new Replay(badTest());
    r1.next();
    expect(() => r1.next()).toThrow(/test/i);
    expect(r1.state.r).toBe(2);

    function* badRead() {
      yield traceEvent("read", "bad", "illegal write", { x: 1 });
      yield traceEvent("finish", "end", "", { final: 1 });
    }
    const r2 = new Replay(badRead());
    expect(() => r2.step()).toThrow(/read/i);
  });

  it("P0: no retry can bypass an invalid event or display a later answer", () => {
    function* bad() {
      yield traceEvent("init", "start", "", { a: 1 });
      yield traceEvent("write", "leak", "", { final: 7 });
      yield traceEvent("finish", "end", "", { final: 8 });
    }
    const r = new Replay(bad());
    expect(() => r.next("output")).toThrow(/early/i);
    expect(() => r.next("output")).toThrow(/early/i);
    expect(r.cursor).toBe(0);
    expect("final" in r.state).toBe(false);
    expect(r.next("full")).toBe(true);
    expect(r.state.a).toBe(1);
    expect(() => r.next("full")).toThrow(/early/i);
  });

  it("manual seek invalidates an older scan and queued timer", () => {
    const clock = makeFakeClock();
    const r = new Replay(longRun());
    const p = new Player();

    r.next();
    p.play(r, "output", 0, () => {
      throw new Error("stale publish should never run");
    });
    clock.tick();
    expect(() => r.seek(2)).toThrow(/unknown/i);
    r.seek(0);
    clock.drain();
    expect(r.cursor).toBe(0);
    expect(r.state).toEqual({});
  });

  it("invalid returns, inactive frames, invalid target slots, and events after finish fail visibly", () => {
    const reject = (events: TraceEvent[], pattern: RegExp) => {
      const r = new Replay(
        (function* () {
          yield* events;
        })()
      );
      expect(() => {
        while (r.next()) {}
      }).toThrow(pattern);
      expect("final" in r.state).toBe(false);
    };

    reject([traceEvent("return", "bad", "")], /unmatched/i);
    reject(
      [traceEvent("call", "enter", "", {}, 1), traceEvent("return", "exit", "", {}, 2)],
      /inactive/i
    );
    reject(
      [traceEvent("output", "bad", "", { a: [0] }, 0, { field: "a", slot: 1 })],
      /slot/i
    );
    reject(
      [traceEvent("finish", "end", "", { final: 7 }), traceEvent("read", "more", "")],
      /after terminal/i
    );
  });

  it("bad generators stop autoplay, preserve last valid stop, and report one error", () => {
    const clock = makeFakeClock();
    const r = new Replay(
      (function* () {
        yield traceEvent("init", "start", "", { i: 0 });
        yield traceEvent("test", "broken", "", { i: 1 });
      })()
    );
    const p = new Player();
    const errors: Error[] = [];
    const frames: Snapshot[] = [];

    p.play(
      r,
      "essential",
      0,
      (s) => frames.push(s),
      (err) => errors.push(err)
    );
    clock.drain();

    expect(frames.length).toBe(1);
    expect(errors.length).toBe(1);
    expect(errors[0].message).toMatch(/test/i);
    expect(r.cursor).toBe(1);
    expect(r.state.i).toBe(0);
  });
});

describe("Trace Engine v2 • outputSource, frame stepping & #239 oracle", () => {
  it("outputSource identifies each written slot producer and hides future writes on rewind", () => {
    const r = new Replay(traceWindowMax([0, 0, 0], 1));
    expect(r.outputSource("res", 0)).toBeUndefined();
    r.next("output");
    const first = r.snapshot();
    expect(r.outputSource("res", 1)).toBeUndefined();
    while (r.next("output")) {}
    const second = r.outputSource("res", 1)!;
    expect(r.outputSource("res", 0)).toEqual(first);
    expect(second.cursor).toBeGreaterThan(first.cursor);
    expect(r.outputSource("res", 2)?.state.idx).toBe(3);

    r.seek(first.cursor);
    expect(r.outputSource("res", 1)).toBeUndefined();
    expect(r.outputSource("res")?.cursor).toBe(first.cursor);
  });

  it("tracks repeated equal-value writes to the same slot across rewind", () => {
    const r = new Replay(
      (function* () {
        yield traceEvent("init", "init", "", { a: [0] });
        for (let i = 0; i < 2; i++) {
          yield traceEvent("output", "write", "", { a: [0] }, 0, { field: "a", slot: 0 });
        }
        yield traceEvent("finish", "done", "", { final: [0] });
      })()
    );
    r.next("output");
    r.next("output");
    expect(r.outputSource("a", 0)?.cursor).toBe(3);
    r.back("output");
    expect(r.outputSource("a", 0)?.cursor).toBe(2);
  });

  it("Step over / Step out / Next decision use real frame IDs on Combinations(3,2)", () => {
    const r = new Replay(traceCombinations(3, 2));
    while (r.next() && !(r.current?.kind === "call" && (r.state.path as number[]).length === 1)) {}
    const callFrame = r.current!.frame;
    expect(r.activeFrame).toBe(callFrame);

    r.move({ kind: "over" });
    expect(r.current?.kind).toBe("return");
    expect(r.current?.frame).toBe(callFrame);
    expect(r.activeFrame).toBe(1);
    expect(r.state.path).toEqual([1]);
    expect(r.state.ans).toEqual([
      [1, 2],
      [1, 3],
    ]);
    expect(r.outputSource("ans", 0)?.state.ans).toEqual([[1, 2]]);

    r.next();
    expect(r.current?.kind).toBe("undo");
    expect(r.state.path).toEqual([]);
  });

  it("#239 k=3 pops indices 3, 2, 1 separately at r=4 and yields exact output stops", () => {
    const r = new Replay(traceWindowMax([1, 3, -1, -3, 5, 3, 6, 7], 3));
    const popped: string[] = [];
    const outputs: number[] = [];

    while (r.step()) {
      const e = r.current!;
      if (e.kind === "undo" && e.anchor === "pop") popped.push(e.why);
      if (e.kind === "output") outputs.push((e.patch.res as number[]).at(-1)!);
    }

    expect(popped).toContain("Popped index 3");
    expect(popped).toContain("Popped index 2");
    expect(popped).toContain("Popped index 1");
    expect(outputs).toEqual([3, 3, 5, 5, 6, 7]);
    expect(r.state.final).toEqual([3, 3, 5, 5, 6, 7]);
  });

  it("independent output oracle catches a skipped write even with identical final array", () => {
    function* mutated() {
      for (const ev of traceWindowMax(Array(20).fill(0), 1)) {
        if (ev.kind === "output" && ev.target?.slot === 9) continue;
        yield ev;
      }
    }
    const collectSlots = (gen: Generator<TraceEvent, void, unknown>) => {
      const run = new Replay(gen);
      const slots: number[] = [];
      while (run.next("output")) {
        if (run.current?.kind === "output" && run.current.target?.slot !== undefined) {
          slots.push(run.current.target.slot);
        }
      }
      expect(run.state.final).toEqual(Array(20).fill(0));
      return slots;
    };

    const desired = Array.from({ length: 20 }, (_, i) => i);
    expect(collectSlots(traceWindowMax(Array(20).fill(0), 1))).toEqual(desired);

    const broken = collectSlots(mutated());
    expect(broken.length).toBe(19);
    expect(desired.findIndex((id, i) => id !== broken[i])).toBe(9);
  });
});

describe("stepViewFilter • Essential / Full / Output across key problems", () => {
  const cases: { id: number; input?: Record<string, unknown> }[] = [
    { id: 228, input: { nums: [0, 1, 2, 4, 5, 7] } },
    { id: 167, input: { numbers: [2, 7, 11, 15], target: 9 } },
    { id: 77, input: { n: 3, k: 2 } },
    { id: 64, input: { grid: [[1, 3, 1], [1, 5, 1], [4, 2, 1]] } },
    { id: 88, input: { nums1: [1, 3], nums2: [2, 4] } },
    { id: 146 },
  ];

  for (const tc of cases) {
    it(`#${tc.id}: view navigation converges cleanly to final step across all modes`, async () => {
      const p = await loadProblem(tc.id);
      expect(p).not.toBeNull();
      const input = tc.input ?? p!.examples[0].input;
      const steps = p!.approaches[0].simulate(input);
      expect(steps.length).toBeGreaterThan(0);

      const lastIdx = steps.length - 1;
      const views: View[] = ["essential", "full", "output"];

      for (const view of views) {
        let cur = 0;
        let guard = 0;
        while (cur < lastIdx && guard < steps.length + 5) {
          const next = findNextInView(steps, cur, view);
          expect(next).toBeGreaterThan(cur);
          expect(next).toBeLessThanOrEqual(lastIdx);
          cur = next;
          guard++;
        }
        expect(cur).toBe(lastIdx);
        expect(isVisibleInView(steps, lastIdx, view)).toBe(true);

        const back = findPrevInView(steps, lastIdx, view);
        expect(back).toBeGreaterThanOrEqual(0);
        expect(back).toBeLessThanOrEqual(lastIdx);
      }

      expect(findNextDecision(steps, 0)).toBeGreaterThanOrEqual(0);
      expect(findNextOutput(steps, 0)).toBeLessThanOrEqual(lastIdx);
      expect(findStepOver(steps, 0)).toBeLessThanOrEqual(lastIdx);
      expect(findStepOut(steps, 0)).toBeLessThanOrEqual(lastIdx);

      expect(
        classifyStepKind(steps[lastIdx], lastIdx > 0 ? steps[lastIdx - 1] : null, lastIdx === 0, true)
      ).toBe("finish");
    });
  }
});
