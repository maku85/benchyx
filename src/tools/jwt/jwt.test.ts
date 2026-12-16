import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { base64UrlDecode, decodeJwt, formatDate, verifyHmacSignature } from "./jwt";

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

describe("verifyHmacSignature", () => {
  // Signed with node:crypto, an implementation independent of the Web Crypto code under test.
  const sign = (alg: "HS256" | "HS384" | "HS512", payload: object, key: string | Buffer) => {
    const input = `${b64url({ alg, typ: "JWT" })}.${b64url(payload)}`;
    const hash = { HS256: "sha256", HS384: "sha384", HS512: "sha512" }[alg];
    return `${input}.${createHmac(hash, key).update(input).digest("base64url")}`;
  };

  it("accepts a valid signature for each supported algorithm", async () => {
    for (const alg of ["HS256", "HS384", "HS512"] as const) {
      const jwt = sign(alg, { sub: "1" }, "s3cret");
      expect(await verifyHmacSignature(jwt, "s3cret")).toEqual({ status: "valid" });
    }
  });

  it("rejects a wrong secret and a tampered payload", async () => {
    const jwt = sign("HS256", { sub: "1" }, "s3cret");
    expect(await verifyHmacSignature(jwt, "wrong")).toEqual({ status: "invalid" });
    const [header, , signature] = jwt.split(".");
    const tampered = `${header}.${b64url({ sub: "2" })}.${signature}`;
    expect(await verifyHmacSignature(tampered, "s3cret")).toEqual({ status: "invalid" });
  });

  it("decodes a Base64 (or Base64URL) secret when asked", async () => {
    const raw = Buffer.from([0xfb, 0xff, 0x00, 0x10, 0x20]);
    const jwt = sign("HS256", { sub: "1" }, raw);
    expect(await verifyHmacSignature(jwt, raw.toString("base64"), true)).toEqual({
      status: "valid",
    });
    expect(await verifyHmacSignature(jwt, raw.toString("base64url"), true)).toEqual({
      status: "valid",
    });
    expect(await verifyHmacSignature(jwt, raw.toString("base64"), false)).toEqual({
      status: "invalid",
    });
  });

  it("reports unsupported algorithms, bad input and an empty secret", async () => {
    const rs = `${b64url({ alg: "RS256" })}.${b64url({})}.sig`;
    expect(await verifyHmacSignature(rs, "x")).toEqual({ status: "unsupported", alg: "RS256" });
    expect((await verifyHmacSignature("a.b", "x")).status).toBe("error");
    expect((await verifyHmacSignature(sign("HS256", {}, "k"), "")).status).toBe("error");
    expect((await verifyHmacSignature(sign("HS256", {}, "k"), "@@", true)).status).toBe("error");
  });
});
