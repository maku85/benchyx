import { describe, expect, it } from "vitest";
import { hslToRgb, parseColor, rgbToHex, rgbToHsl } from "./color";

describe("parseColor", () => {
  it("parses 6- and 3-digit hex, with or without #", () => {
    expect(parseColor("#38bdf8")).toEqual({ r: 56, g: 189, b: 248 });
    expect(parseColor("FFF")).toEqual({ r: 255, g: 255, b: 255 });
  });

  it("parses rgb() and rgba(), clamping to 255", () => {
    expect(parseColor("rgb(10, 20, 30)")).toEqual({ r: 10, g: 20, b: 30 });
    expect(parseColor("rgba(300,0,0,0.5)")).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("parses hsl()", () => {
    expect(parseColor("hsl(120, 100%, 50%)")).toEqual({ r: 0, g: 255, b: 0 });
  });

  it("rejects anything else", () => {
    expect(parseColor("#12345")).toBeNull();
    expect(parseColor("blue")).toBeNull();
    expect(parseColor("")).toBeNull();
  });
});

describe("conversions", () => {
  it("formats hex with zero padding", () => {
    expect(rgbToHex({ r: 0, g: 10, b: 255 })).toBe("#000aff");
  });

  it("round-trips HSL for primary and grey colors", () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, l: 50 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
    expect(hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 });
  });

  it("keeps hex -> hsl -> rgb stable", () => {
    const rgb = parseColor("#38bdf8");
    if (!rgb) throw new Error("unparsed");
    const { h, s, l } = rgbToHsl(rgb);
    const back = hslToRgb(h, s, l);
    for (const k of ["r", "g", "b"] as const)
      expect(Math.abs(back[k] - rgb[k])).toBeLessThanOrEqual(3);
  });
});
