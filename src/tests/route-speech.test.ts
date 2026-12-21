import { describe, expect, it } from "vitest";
import { parseRoute } from "@/utils/route";
import { chunkText } from "@/utils/speech";

describe("route and speech helpers", () => {
  it("parses valid routes and rejects junk", () => {
    expect(parseRoute("#cs/OOPS/2")).toEqual({ section: "cs", subject: "OOPS", question: 2 });
    expect(parseRoute("#dsa/abc")?.problem).toBeUndefined();
    expect(parseRoute("#nope")).toBeNull();
  });
  it("chunks long text without losing words", () => {
    const text = "Encapsulation keeps data and methods together. ".repeat(20).trim();
    const chunks = chunkText(text);
    expect(chunks.every((c) => c.length <= 180)).toBe(true);
    expect(chunks.join(" ")).toBe(text);
    expect(chunkText("  ")).toEqual([]);
  });
});
