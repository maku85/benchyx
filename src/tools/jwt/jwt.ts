export interface JwtPayload {
  iat?: number;
  nbf?: number;
  exp?: number;
  [key: string]: unknown;
}

export interface DecodedJwt {
  header: Record<string, unknown> | null;
  payload: JwtPayload | null;
  signature: string;
  isExpired: boolean;
  error?: string;
}

/**
 * Decodes a Base64Url encoded string to a UTF-8 string.
 */
export function base64UrlDecode(str: string): string {
  try {
    // Replace URL-safe characters and add padding
    let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) {
      base64 += "=";
    }

    // Decode base64 and handle UTF-8 characters
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return new TextDecoder().decode(bytes);
  } catch {
    throw new Error("Invalid token encoding");
  }
}

/**
 * Formats a Unix timestamp into a human-readable date string.
 */
export function formatDate(timestamp: number | undefined): string {
  if (timestamp === undefined) return "N/A";
  try {
    return new Date(timestamp * 1000).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "medium",
    });
  } catch {
    return "Invalid Date";
  }
}

export function decodeJwt(token: string, now = Math.floor(Date.now() / 1000)): DecodedJwt | null {
  const trimmedInput = token.trim();
  if (!trimmedInput) return null;

  const parts = trimmedInput.split(".");
  if (parts.length !== 3) {
    return {
      header: null,
      payload: null,
      signature: "",
      isExpired: false,
      error: "Invalid JWT format",
    };
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    const signature = parts[2];

    const isExpired = typeof payload.exp === "number" ? payload.exp < now : false;

    return {
      header,
      payload,
      signature,
      isExpired,
    };
  } catch (e) {
    return {
      header: null,
      payload: null,
      signature: "",
      isExpired: false,
      error: e instanceof Error ? e.message : "Invalid token encoding",
    };
  }
}

const HMAC_HASHES: Record<string, string> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

export const SUPPORTED_VERIFY_ALGS = Object.keys(HMAC_HASHES);

export type SignatureCheck =
  | { status: "valid" | "invalid" }
  | { status: "unsupported"; alg: string }
  | { status: "error"; message: string };

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  let normalized = base64.trim().replace(/-/g, "+").replace(/_/g, "/");
  while (normalized.length % 4) normalized += "=";
  const binary = atob(normalized);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/**
 * Checks an HS256/HS384/HS512 signature with the shared secret, entirely in the browser (Web Crypto).
 * The secret is UTF-8 text unless secretIsBase64, as some issuers hand out Base64-encoded keys.
 */
export async function verifyHmacSignature(
  token: string,
  secret: string,
  secretIsBase64 = false,
): Promise<SignatureCheck> {
  const parts = token.trim().split(".");
  if (parts.length !== 3) return { status: "error", message: "Invalid JWT format" };

  let alg: unknown;
  try {
    alg = JSON.parse(base64UrlDecode(parts[0])).alg;
  } catch {
    return { status: "error", message: "Invalid token header" };
  }
  const hash = typeof alg === "string" ? HMAC_HASHES[alg] : undefined;
  if (!hash) return { status: "unsupported", alg: String(alg) };

  let key: Uint8Array<ArrayBuffer>;
  try {
    key = secretIsBase64 ? base64ToBytes(secret) : new TextEncoder().encode(secret);
  } catch {
    return { status: "error", message: "The secret is not valid Base64" };
  }
  // Web Crypto rejects zero-length HMAC keys.
  if (key.length === 0) return { status: "error", message: "Enter the secret" };

  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash }, false, [
    "sign",
  ]);
  const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, signingInput));
  return { status: bytesToBase64Url(expected) === parts[2] ? "valid" : "invalid" };
}
