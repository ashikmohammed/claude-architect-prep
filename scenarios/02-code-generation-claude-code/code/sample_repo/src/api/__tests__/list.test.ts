import { describe, it, expect } from "vitest";
import { paginate } from "../list";

describe("paginate", () => {
  it("puts the remainder on a short last page when total is not a multiple", () => {
    const pages = paginate(Array.from({ length: 25 }, (_, i) => i), 10);
    expect(pages.map((p) => p.length)).toEqual([10, 10, 5]);
  });

  it("returns no pages for an empty list", () => {
    expect(paginate([], 10)).toEqual([]);
  });
});
