import { describe, expect, it } from "vitest";
import { changedCells } from "@/engine/simulation/helpers";
import { dagLayers, inorderRanks } from "@/engine/simulation/layout";

describe("visualizer layout and tracing", () => {
  it("keeps a skewed tree as wide as its node count", () => {
    expect([...inorderRanks([1, null, 2, null, null, null, 3]).keys()]).toEqual([0, 2, 6]);
  });
  it("layers a DAG and rejects a cycle", () => {
    const e = [{ from: 0, to: 1 }, { from: 1, to: 2 }, { from: 0, to: 2 }];
    expect(dagLayers(["0", "1", "2"], e)?.get("2")).toBe(2);
    expect(dagLayers(["0", "1", "2"], [...e, { from: 2, to: 0 }])).toBeNull();
  });
  it("marks changed dp and grid cells", () => {
    const keys = changedCells({ dp: [0, 0], grid: [[1, 2]] }, { dp: [0, 5], grid: [[1, 3]] }).map((h) => h.key);
    expect(keys).toEqual([1, "0,1"]);
  });
});
