type FillRandom = (bytes: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>;

const fillRandom: FillRandom = (bytes) => crypto.getRandomValues(bytes);

/** Random start for the per-millisecond counter: 11 bits, leaving at least 2048 increments in 12. */
function counterSeed(random: FillRandom) {
  const [hi, lo] = random(new Uint8Array(2));
  return ((hi << 8) | lo) & 0x7ff;
}

function formatUuid(bytes: Uint8Array) {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * RFC 9562 UUIDv7s: a 48-bit Unix millisecond timestamp followed by random bits.
 * The batch is strictly increasing: UUIDs sharing a millisecond use rand_a as a counter
 * (RFC 9562 §6.2, method 1), moving to the next millisecond if the counter overflows.
 */
export function uuidV7Batch(count: number, now = Date.now(), random = fillRandom): string[] {
  const result: string[] = [];
  let timestamp = now;
  let counter = counterSeed(random);

  for (let i = 0; i < count; i++) {
    if (i > 0 && ++counter > 0xfff) {
      timestamp++;
      counter = counterSeed(random);
    }
    const bytes = random(new Uint8Array(16));
    for (let k = 0; k < 6; k++) bytes[k] = Math.floor(timestamp / 2 ** (8 * (5 - k))) & 0xff;
    bytes[6] = 0x70 | (counter >> 8); // version 7 + counter high bits
    bytes[7] = counter & 0xff;
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 9562 variant
    result.push(formatUuid(bytes));
  }
  return result;
}

/** The creation time embedded in a UUIDv7. */
export function uuidV7Timestamp(uuid: string): Date {
  return new Date(Number.parseInt(uuid.replace(/-/g, "").slice(0, 12), 16));
}
