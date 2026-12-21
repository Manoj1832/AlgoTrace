import { describe, expect, it } from "vitest";
import { annotate, diffSequence } from "@/engine/simulation/trace";

describe("stack, queue and matrix tracing", () => {
  it("detects push, pop and dequeue", () => {
    expect(diffSequence([1, 2], [1, 2, 3])).toMatchObject({ added: [3], removed: [] });
    expect(diffSequence([1, 2, 3], [1, 2])).toMatchObject({ added: [], removed: [3] });
    expect(diffSequence([1, 2, 3], [2, 3, 4])).toEqual({ added: [4], removed: [1], front: 1 });
  });
  it("records matrix visit order once per cell", () => {
    const step = (prev: Record<string, unknown>, key: string) => {
      const next: Record<string, unknown> = { grid: [[0, 0]] };
      annotate(prev, next, [{ target: "cell", key, color: "blue" }]);
      return next;
    };
    expect(step(step(step({}, "0,0"), "0,1"), "0,0").trail).toEqual(["0,0", "0,1"]);
  });
});
