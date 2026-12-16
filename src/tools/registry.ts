import {
  ArrowLeftRight,
  Binary,
  Calculator,
  Clock,
  Fingerprint,
  Hash,
  Key,
  type LucideIcon,
  Palette,
  Regex,
  SquareTerminal,
} from "lucide-react";

export interface ToolInfo {
  /** URL segment: the tool lives at /<id>/ */
  id: string;
  /** Short label for the sidebar */
  name: string;
  icon: LucideIcon;
  /** Page title and heading, worded as people search for it */
  title: string;
  description: string;
}

export const TOOLS: ToolInfo[] = [
  {
    id: "json",
    name: "JSON",
    icon: SquareTerminal,
    title: "JSON Formatter & Validator",
    description: "Format, minify and validate JSON in your browser. Nothing is sent to a server.",
  },
  {
    id: "jwt",
    name: "JWT",
    icon: Key,
    title: "JWT Decoder & Verifier",
    description:
      "Decode JSON Web Tokens (header, payload, issued-at, not-before and expiry dates) and verify HS256, HS384 and HS512 signatures. Runs entirely in your browser: the token and secret are never sent anywhere.",
  },
  {
    id: "encode",
    name: "Encode",
    icon: Hash,
    title: "Base64 & URL Encoder / Decoder",
    description: "Encode and decode Base64 (UTF-8 safe) and URL components in your browser.",
  },
  {
    id: "regex",
    name: "Regex",
    icon: Regex,
    title: "Regex Tester",
    description:
      "Test JavaScript regular expressions with live match highlighting and the g, i and m flags.",
  },
  {
    id: "time",
    name: "Time",
    icon: Clock,
    title: "Unix Timestamp Converter",
    description:
      "Convert Unix timestamps (seconds or milliseconds) and ISO 8601 dates, with relative time and local or UTC display.",
  },
  {
    id: "diff",
    name: "Diff",
    icon: ArrowLeftRight,
    title: "Text Diff Checker",
    description:
      "Compare two texts line by line, side by side, and copy the result as a unified diff.",
  },
  {
    id: "uuid",
    name: "UUID",
    icon: Fingerprint,
    title: "UUID Generator",
    description:
      "Generate random v4 or time-ordered v7 UUIDs in bulk, uppercase or without dashes.",
  },
  {
    id: "hash",
    name: "Hash",
    icon: Binary,
    title: "SHA Hash Generator",
    description:
      "Compute SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text, in your browser with the Web Crypto API.",
  },
  {
    id: "color",
    name: "Color",
    icon: Palette,
    title: "Color Converter (HEX, RGB, HSL)",
    description: "Convert colors between HEX, RGB and HSL, with a color picker and live preview.",
  },
  {
    id: "numberbase",
    name: "Base",
    icon: Calculator,
    title: "Number Base Converter",
    description:
      "Convert numbers between binary, octal, decimal and hexadecimal, with no size limit.",
  },
];

/** Shown at the site root. */
export const DEFAULT_TOOL_ID = "json";

export function findTool(id: string | undefined): ToolInfo | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

/** Tool for a pathname (without the base path), e.g. "/jwt/" → jwt; the root and unknown paths → default tool. */
export function toolIdFromPathname(pathname: string | null): string {
  const segment = pathname?.split("/").find(Boolean);
  return findTool(segment)?.id ?? DEFAULT_TOOL_ID;
}
