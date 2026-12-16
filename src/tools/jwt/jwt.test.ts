import { describe, expect, it } from "vitest";
import { base64UrlDecode, decodeJwt, formatDate } from "./jwt";

const b64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = (payload: object) => `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url(payload)}.sig`;

describe("base64UrlDecode", () => {
  it("decodes URL-safe alphabet without padding, as UTF-8", () => {
    expect(base64UrlDecode(Buffer.from("città ✓ ?>").toString("base64url"))).toBe("città ✓ ?>");
  });

  it("throws a readable error on invalid input", () => {
    expect(() => base64UrlDecode("!!!")).toThrow("Invalid token encoding");
  });
});

describe("decodeJwt", () => {
  const now = 1_700_000_000;

  it("returns null for empty input", () => {
    expect(decodeJwt("  ", now)).toBeNull();
  });

  it("decodes header, payload and signature", () => {
    const decoded = decodeJwt(token({ sub: "42", exp: now + 60 }), now);
    expect(decoded).toEqual({
      header: { alg: "HS256", typ: "JWT" },
      payload: { sub: "42", exp: now + 60 },
      signature: "sig",
      isExpired: false,
    });
  });

  it("flags expired tokens and ignores a missing exp", () => {
    expect(decodeJwt(token({ exp: now - 1 }), now)?.isExpired).toBe(true);
    expect(decodeJwt(token({ sub: "1" }), now)?.isExpired).toBe(false);
  });

  it("reports malformed tokens", () => {
    expect(decodeJwt("a.b", now)?.error).toBe("Invalid JWT format");
    expect(decodeJwt("a.b.c", now)?.error).toBeTruthy();
  });
});

describe("formatDate", () => {
  it("returns N/A without a timestamp", () => {
    expect(formatDate(undefined)).toBe("N/A");
  });
});
