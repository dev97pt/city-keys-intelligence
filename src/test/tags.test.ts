import { describe, expect, it } from "vitest";
import { parseTags } from "@/lib/tags";

describe("parseTags", () => {
  it("trims, drops blanks and removes duplicates regardless of case", () => {
    expect(parseTags(" Finance, housing ,, finance,  Legal   &  Documentation ")).toEqual([
      "Finance", "housing", "Legal & Documentation",
    ]);
  });
  it("returns nothing for empty input", () => {
    expect(parseTags(" , ")).toEqual([]);
  });
});
