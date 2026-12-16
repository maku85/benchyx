import { describe, expect, it } from "vitest";
import { runRegex } from "./regex";

describe("runRegex", () => {
  it("returns the whole text as one segment without a pattern", () => {
    expect(runRegex("", "g", "abc")).toEqual({
      matches: [],
      segments: [{ text: "abc", isMatch: false }],
      error: null,
    });
  });

  it("splits the text into matching and non-matching segments", () => {
    const result = runRegex("\\d+", "g", "a1b22");
    expect(result.matches).toEqual(["1", "22"]);
    expect(result.segments).toEqual([
      { text: "a", isMatch: false },
      { text: "1", isMatch: true },
      { text: "b", isMatch: false },
      { text: "22", isMatch: true },
    ]);
  });

  it("finds every match even without the g flag, and honours i", () => {
    expect(runRegex("a", "i", "aAa").matches).toEqual(["a", "A", "a"]);
  });

  it("terminates on patterns that match the empty string", () => {
    expect(runRegex("x*", "g", "ab").matches).toEqual(["", "", ""]);
  });

  it("reports invalid patterns", () => {
    expect(runRegex("(", "g", "abc").error).toMatch(/Invalid regular expression/);
  });
});
