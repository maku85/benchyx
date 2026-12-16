import { describe, expect, it } from "vitest";
import { uuidV7Batch, uuidV7Timestamp } from "./uuid";

const V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("uuidV7Batch", () => {
  const now = Date.UTC(2026, 11, 16, 12, 34, 56, 789);

  it("produces RFC 9562 version 7 / variant 10 UUIDs carrying the timestamp", () => {
    const [uuid] = uuidV7Batch(1, now);
    expect(uuid).toMatch(V7);
    expect(uuidV7Timestamp(uuid).getTime()).toBe(now);
  });

  it("is strictly increasing within a batch generated in one millisecond", () => {
    const batch = uuidV7Batch(50, now);
    expect(new Set(batch).size).toBe(50);
    expect([...batch].sort()).toEqual(batch);
    for (const uuid of batch) expect(uuid).toMatch(V7);
  });

  it("moves to the next millisecond when the counter overflows", () => {
    // All-ones randomness seeds the counter at its highest start, 0x7ff: 2049 UUIDs fit in 12 bits.
    const ones = (bytes: Uint8Array<ArrayBuffer>) => bytes.fill(0xff);
    const batch = uuidV7Batch(2051, now, ones);
    expect([...batch].sort()).toEqual(batch);
    expect(uuidV7Timestamp(batch[2048]).getTime()).toBe(now);
    expect(uuidV7Timestamp(batch[2049]).getTime()).toBe(now + 1);
    for (const uuid of batch) expect(uuid).toMatch(V7);
  });

  it("encodes timestamps beyond 32 bits correctly", () => {
    const far = 2 ** 47 + 12345;
    expect(uuidV7Timestamp(uuidV7Batch(1, far)[0]).getTime()).toBe(far);
  });
});
