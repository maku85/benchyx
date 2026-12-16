import { afterEach, describe, expect, it, vi } from "vitest";
import { getRelativeTime, parseDate } from "./time";

describe("parseDate", () => {
  it("treats small numbers as seconds and large ones as milliseconds", () => {
    expect(parseDate("1700000000")?.toISOString()).toBe("2023-11-14T22:13:20.000Z");
    expect(parseDate("1700000000000")?.toISOString()).toBe("2023-11-14T22:13:20.000Z");
  });

  it("parses ISO 8601 strings", () => {
    expect(parseDate("2024-02-29T12:00:00Z")?.toISOString()).toBe("2024-02-29T12:00:00.000Z");
  });

  it("returns null for empty or invalid input", () => {
    expect(parseDate("")).toBeNull();
    expect(parseDate("not a date")).toBeNull();
  });
});

describe("getRelativeTime", () => {
  afterEach(() => vi.useRealTimers());

  it("picks the largest unit, past and future", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-01T00:00:00Z"));
    const at = (iso: string) => getRelativeTime(new Date(iso));
    expect(at("2023-12-31T23:59:30Z")).toBe("a few seconds ago");
    expect(at("2023-12-31T23:55:00Z")).toBe("5m ago");
    expect(at("2024-01-01T03:00:00Z")).toBe("in 3h");
    expect(at("2024-01-11T00:00:00Z")).toBe("in 10d");
    expect(at("2023-10-01T00:00:00Z")).toBe("3mo ago");
    expect(at("2026-01-01T00:00:00Z")).toBe("in 2y");
  });
});
