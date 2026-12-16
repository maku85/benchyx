import { describe, expect, it } from "vitest";
import { parseBigInt } from "./numberbase";

describe("parseBigInt", () => {
  it("parses each base", () => {
    expect(parseBigInt("1010", 2)).toBe(BigInt(10));
    expect(parseBigInt("17", 8)).toBe(BigInt(15));
    expect(parseBigInt(" 255 ", 10)).toBe(BigInt(255));
    expect(parseBigInt("fF", 16)).toBe(BigInt(255));
  });

  it("keeps precision beyond Number.MAX_SAFE_INTEGER", () => {
    expect(parseBigInt("ffffffffffffffffffff", 16)?.toString(10)).toBe("1208925819614629174706175");
  });

  it("rejects digits outside the base and empty input", () => {
    expect(parseBigInt("102", 2)).toBeNull();
    expect(parseBigInt("g", 16)).toBeNull();
    expect(parseBigInt("-5", 10)).toBeNull();
    expect(parseBigInt("  ", 10)).toBeNull();
  });
});
