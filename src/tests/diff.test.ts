import { describe, expect, it } from "vitest";
import { searchRange, variableChanges } from "@/engine/simulation/diff";

describe("binary search range and step diff", () => {
  const mid = [{ target: "array", key: 2 }];
  it("finds the live range only for index pointers", () => {
    expect(searchRange({ l: 0, m: 2, r: 4 }, 5, mid)).toEqual({ lo: 0, hi: 4 });
    expect(searchRange({ l: 1, m: 2, r: 11 }, 5, mid)).toBeNull();
    expect(searchRange({ l: 0, m: 2, r: 4 }, 5, [])).toBeNull();
  });
  it("lists only changed scalars", () => {
    expect(variableChanges({ l: 0, r: 4, a: [1] }, { l: 3, r: 4, a: [2] })).toEqual([{ name: "l", from: "0", to: "3" }]);
  });
});
