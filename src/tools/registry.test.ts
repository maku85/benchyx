import { describe, expect, it } from "vitest";
import { DEFAULT_TOOL_ID, TOOLS, toolIdFromPathname } from "./registry";

describe("toolIdFromPathname", () => {
  it("maps a tool path to its id, with or without trailing slash", () => {
    expect(toolIdFromPathname("/jwt/")).toBe("jwt");
    expect(toolIdFromPathname("/numberbase")).toBe("numberbase");
  });

  it("falls back to the default tool for the root, unknown paths and null", () => {
    expect(toolIdFromPathname("/")).toBe(DEFAULT_TOOL_ID);
    expect(toolIdFromPathname("/nope/")).toBe(DEFAULT_TOOL_ID);
    expect(toolIdFromPathname(null)).toBe(DEFAULT_TOOL_ID);
  });
});

describe("TOOLS", () => {
  it("has unique, URL-safe ids", () => {
    const ids = TOOLS.map((tool) => tool.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });
});
