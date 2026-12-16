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
