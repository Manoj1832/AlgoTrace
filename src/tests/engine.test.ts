import { describe, expect, it } from "vitest";
import { CallStackManager, ExecutionEngine, ProgramCounter } from "@/engine/core/ExecutionEngine";

describe("OOP + OS ExecutionEngine", () => {
  it("ProgramCounter tracks Java and Python lines independently via copies", () => {
    const pc = new ProgramCounter();
    const jl = [3, 4];
    const pl = [2];
    pc.seek(jl, pl);
    jl.push(99);
    expect(pc.javaLines).toEqual([3, 4]);
    expect(pc.pythonLines).toEqual([2]);
  });

  it("CallStackManager marks caller waiting on push and restores active on pop", () => {
    const cs = new CallStackManager();
    cs.push("main()", { n: 3 });
    expect(cs.snapshot()[0].status).toBe("active");

    cs.push("dfs(1)", { i: 1 });
    expect(cs.depth()).toBe(2);
    expect(cs.snapshot()[0].status).toBe("waiting");
    expect(cs.snapshot()[1].status).toBe("active");

    const popped = cs.pop(42);
    expect(popped?.returnValue).toBe(42);
    expect(popped?.status).toBe("returned");
    expect(cs.depth()).toBe(1);
    expect(cs.snapshot()[0].status).toBe("active");
  });

  it("ExecutionEngine produces immutable Memento snapshots in Fetch -> Writeback order", () => {
    const engine = new ExecutionEngine();
    const arr = [1, 2, 3];

    engine.step({
      phase: "FETCH",
      javaLines: [3],
      pythonLines: [3],
      operation: "Check index 0",
      variables: { i: 0, val: arr[0] },
      dataStructures: { array: arr },
      explanation: "Read before mutating.",
    });

    // Mutate source array after step 0 — snapshot MUST stay unchanged!
    arr[0] = 99;

    engine.step({
      phase: "WRITEBACK",
      javaLines: [4],
      pythonLines: [4],
      operation: "Update index 0",
      variables: { i: 0, val: arr[0] },
      dataStructures: { array: arr },
      explanation: "Updated after check.",
    });

    const steps = engine.build();
    expect(steps.length).toBe(2);
    expect((steps[0].dataStructures.array as number[])[0]).toBe(1);
    expect((steps[1].dataStructures.array as number[])[0]).toBe(99);
    expect(steps[0].operation).toContain("[FETCH]");
    expect(steps[1].operation).toContain("[WRITEBACK]");
  });
});
