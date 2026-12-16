export function parseBigInt(digits: string, radix: number): bigint | null {
  const trimmed = digits.trim();
  if (!trimmed) return null;

  let value = BigInt(0);
  const r = BigInt(radix);
  for (const ch of trimmed.toLowerCase()) {
    const digit = Number.parseInt(ch, radix);
    if (Number.isNaN(digit)) return null;
    value = value * r + BigInt(digit);
  }
  return value;
}
