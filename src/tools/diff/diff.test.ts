import { describe, expect, it } from "vitest";
import { computeDiff, MAX_DIFF_CELLS } from "./diff";

const shape = (a: string, b: string) =>
  (computeDiff(a, b) ?? []).map(({ left, right }) =>
    left.type === "unchanged"
      ? `  ${left.value}`
      : left.type === "removed"
        ? `- ${left.value}`
        : `+ ${right.value}`,
  );

describe("computeDiff", () => {
  it("returns nothing when both sides are empty", () => {
    expect(computeDiff("", "")).toEqual([]);
  });

  it("marks identical text as unchanged", () => {
    expect(shape("a\nb", "a\nb")).toEqual(["  a", "  b"]);
  });

  it("aligns insertions, deletions and replacements around common lines", () => {
    expect(shape("a\nb\nc", "a\nc\nd")).toEqual(["  a", "- b", "  c", "+ d"]);
    expect(shape("x", "y")).toEqual(["- x", "+ y"]);
  });

  it("treats an empty side as no lines, not as one empty line", () => {
    expect(shape("", "new")).toEqual(["+ new"]);
    expect(shape("old", "")).toEqual(["- old"]);
  });

  it("keeps a null placeholder on the opposite side for alignment", () => {
    const [row] = computeDiff("a", "") ?? [];
    expect(row.right.value).toBeNull();
  });
});

describe("computeDiff limits", () => {
  it("returns null instead of allocating a table above MAX_DIFF_CELLS", () => {
    const side = Array.from({ length: Math.ceil(Math.sqrt(MAX_DIFF_CELLS)) + 1 }, (_, i) => `${i}`);
    expect(computeDiff(side.join("\n"), side.join("\n"))).toBeNull();
  });

  it("still diffs inputs just under the limit", () => {
    const side = Array.from({ length: 1000 }, (_, i) => `${i}`);
    expect(computeDiff(side.join("\n"), side.join("\n"))).toHaveLength(1000);
  });
});
