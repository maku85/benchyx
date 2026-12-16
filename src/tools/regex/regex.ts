export type Segment = { text: string; isMatch: boolean };

export interface RegexResult {
  matches: string[];
  segments: Segment[];
  error: string | null;
}

/** All matches of the pattern in the text, and the text split into matching and non-matching segments. */
export function runRegex(pattern: string, flags: string, testString: string): RegexResult {
  if (!pattern)
    return {
      matches: [],
      segments: [{ text: testString, isMatch: false }],
      error: null,
    };

  try {
    const activeFlags = flags.includes("g") ? flags : `${flags}g`;
    const regex = new RegExp(pattern, activeFlags);
    const allMatches = Array.from(testString.matchAll(regex));

    const segs: Segment[] = [];
    let lastIndex = 0;

    for (const match of allMatches) {
      if (match.index === undefined) continue;

      if (match.index > lastIndex) {
        segs.push({
          text: testString.slice(lastIndex, match.index),
          isMatch: false,
        });
      }

      segs.push({ text: match[0], isMatch: true });
      lastIndex = match.index + match[0].length;

      if (match[0].length === 0) {
        if (lastIndex >= testString.length) break;
      }
    }

    if (lastIndex < testString.length) {
      segs.push({ text: testString.slice(lastIndex), isMatch: false });
    }

    return {
      matches: allMatches.map((m) => m[0]),
      segments: segs,
      error: null,
    };
  } catch (e) {
    return {
      matches: [],
      segments: [{ text: testString, isMatch: false }],
      error: e instanceof Error ? e.message : "Invalid regular expression",
    };
  }
}
