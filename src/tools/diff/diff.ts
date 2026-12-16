export type DiffType = "added" | "removed" | "unchanged";

export interface DiffLine {
  type: DiffType;
  value: string | null;
}

/**
 * The LCS table has (lines of original + 1) x (lines of modified + 1) cells of 4 bytes:
 * 10M cells is about 40 MB, e.g. two files of ~3,000 lines each.
 */
export const MAX_DIFF_CELLS = 10_000_000;

export type DiffRow = { left: DiffLine; right: DiffLine };

/**
 * Line diff via longest common subsequence; each row pairs the left and right side.
 * Returns null when the inputs are too large to diff without exhausting memory.
 */
export function computeDiff(original: string, modified: string): DiffRow[] | null {
  if (!original && !modified) return [];

  // "".split("\n") is [""]: an empty side would show a phantom empty line
  const toLines = (text: string) => (text === "" ? [] : text.split("\n"));
  const oldLines = toLines(original);
  const newLines = toLines(modified);

  const m = oldLines.length;
  const n = newLines.length;
  if ((m + 1) * (n + 1) > MAX_DIFF_CELLS) return null;
  const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const result: DiffRow[] = [];
  let i = m,
    j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      result.unshift({
        left: { type: "unchanged", value: oldLines[i - 1] },
        right: { type: "unchanged", value: newLines[j - 1] },
      });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      result.unshift({
        left: { type: "added", value: null }, // Placeholder for alignment
        right: { type: "added", value: newLines[j - 1] },
      });
      j--;
    } else {
      result.unshift({
        left: { type: "removed", value: oldLines[i - 1] },
        right: { type: "removed", value: null }, // Placeholder for alignment
      });
      i--;
    }
  }
  return result;
}
