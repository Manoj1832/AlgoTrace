import { describe, expect, it } from "vitest";
import { loadProblem } from "@/problems/registry";

const run = async (id: number, input: Record<string, unknown>) =>
  (await loadProblem(id))!.approaches[0].simulate(input);
const tree = [5, 3, 6, 2, 4, null, 7];
const final = (steps: Awaited<ReturnType<typeof run>>) =>
  (steps.at(-1)!.dataStructures.tree as (number | null)[]).join();

describe("detailed tree traces", () => {
  it("traverses in all three orders", async () => {
    expect((await run(94, { tree })).at(-1)!.output).toEqual([2, 3, 4, 5, 6, 7]);
    expect((await run(144, { tree })).at(-1)!.output).toEqual([5, 3, 2, 4, 6, 7]);
    expect((await run(145, { tree })).at(-1)!.output).toEqual([2, 4, 3, 7, 6, 5]);
  });
  it("inverts, inserts and deletes", async () => {
    expect(final(await run(226, { tree: [4, 2, 7, 1, 3, 6, 9] }))).toBe("4,7,2,9,6,3,1");
    expect(final(await run(701, { tree: [4, 2, 7], val: 5 }))).toContain("5");
    const after = (await run(450, { tree, key: 3 })).at(-1)!.dataStructures.tree as (number | null)[];
    expect(after.filter((v) => v !== null)).toEqual([5, 4, 6, 2, 7]);
  });
});
