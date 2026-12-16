"use client";

import { Copy, Palette } from "lucide-react";
import { useMemo, useState } from "react";
import { SplitPanel } from "@/components/SplitPanel";
import { Toolbar } from "@/components/Toolbar";
import { parseColor, rgbToHex, rgbToHsl } from "./color";

export function ColorTool() {
  const [input, setInput] = useState("#38bdf8");

  const rgb = useMemo(() => parseColor(input), [input]);
  const error = input.trim() !== "" && rgb === null;

  const hex = rgb ? rgbToHex(rgb) : "";
  const rgbString = rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : "";
  const hsl = rgb ? rgbToHsl(rgb) : null;
  const hslString = hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : "";

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleClear = () => setInput("");

  return (
    <div className="flex flex-col h-full bg-background">
      <Toolbar
        onCopy={() => hex && handleCopy(hex)}
        onClear={handleClear}
        status={error ? "Invalid color" : rgb ? "Parsed" : "Ready"}
      />

      <SplitPanel
        left={
          <div className="flex flex-col h-full bg-background">
            <div className="px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 border-b border-border/50 bg-muted/5">
              Input
            </div>
            <div className="p-4 flex items-center gap-3">
              <input
                type="color"
                value={rgb ? rgbToHex(rgb) : "#000000"}
                onChange={(e) => setInput(e.target.value)}
                className="w-10 h-10 rounded border border-border/50 bg-transparent cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="#38bdf8, rgb(56, 189, 248), hsl(199, 94%, 60%)..."
                spellCheck={false}
                className="flex-1 px-3 py-2 bg-muted/30 border border-border/50 rounded-md font-mono text-sm focus:outline-none focus:ring-1 focus:ring-border"
              />
            </div>
          </div>
        }
        right={
          <div className="flex flex-col h-full bg-muted/5">
            <div className="px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 border-b border-border/50 bg-muted/5">
              Output
            </div>
            <div className="flex-1 p-4 space-y-4 overflow-auto">
              {error ? (
                <div className="text-destructive/80 bg-destructive/10 p-4 rounded border border-destructive/20 animate-in fade-in duration-200">
                  <div className="font-bold text-[10px] uppercase mb-1">Error</div>
                  Unrecognized color format.
                </div>
              ) : rgb ? (
                <div className="space-y-4 animate-in slide-in-from-right-2 duration-300">
                  <div
                    className="h-20 rounded-md border border-border/50"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="space-y-2">
                    <OutputItem label="HEX" value={hex} onCopy={() => handleCopy(hex)} />
                    <OutputItem
                      label="RGB"
                      value={rgbString}
                      onCopy={() => handleCopy(rgbString)}
                    />
                    <OutputItem
                      label="HSL"
                      value={hslString}
                      onCopy={() => handleCopy(hslString)}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground/20 space-y-4 select-none">
                  <Palette className="w-12 h-12 stroke-[1px]" />
                  <p className="italic text-sm">Enter a color to see conversions...</p>
                </div>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}

function OutputItem({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
  onCopy: () => void;
}) {
  return (
    <div className="group relative flex flex-col p-3 bg-muted/30 rounded border border-border/50 transition-colors hover:bg-muted/50 hover:border-border">
      <span className="text-[9px] uppercase font-semibold text-muted-foreground/60 mb-1 leading-none">
        {label}
      </span>
      <div className="font-mono text-sm text-foreground break-all pr-8 select-all">{value}</div>
      <button
        type="button"
        onClick={onCopy}
        className="absolute right-2 bottom-2.5 p-1.5 rounded-md bg-background border border-border/50 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 transition-all hover:text-foreground hover:border-border shadow-sm"
        title="Copy"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
