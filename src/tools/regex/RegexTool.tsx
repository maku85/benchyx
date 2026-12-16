"use client";

import { useEffect, useRef, useState } from "react";
import { SplitPanel } from "@/components/SplitPanel";
import { Toolbar } from "@/components/Toolbar";
import { cn } from "@/lib/utils";
import { type RegexResult, runRegex } from "./regex";
import type { RegexRequest } from "./regex.worker";

/** A pattern still running after this long is assumed to backtrack catastrophically. */
const TIMEOUT_MS = 1000;

export function RegexTool() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [testString, setTestString] = useState("");
  const [result, setResult] = useState<RegexResult>(() => runRegex("", "g", ""));
  const workerRef = useRef<Worker | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (!pattern) {
      setResult(runRegex("", flags, testString));
      return;
    }

    if (!workerRef.current) {
      workerRef.current = new Worker(new URL("./regex.worker.ts", import.meta.url));
    }
    const worker = workerRef.current;
    const id = ++requestId.current;
    let pending = true;

    const onMessage = ({ data }: MessageEvent<{ id: number; result: RegexResult }>) => {
      if (data.id !== id) return;
      pending = false;
      clearTimeout(timer);
      setResult(data.result);
    };
    // Terminating is the only way to stop a regex that is still running.
    const stop = () => {
      worker.terminate();
      if (workerRef.current === worker) workerRef.current = null;
    };
    const timer = setTimeout(() => {
      pending = false;
      stop();
      setResult({
        matches: [],
        segments: [{ text: testString, isMatch: false }],
        error: `Stopped after ${TIMEOUT_MS / 1000} s: the pattern probably backtracks catastrophically on this text (e.g. nested quantifiers like (a+)+).`,
      });
    }, TIMEOUT_MS);

    worker.addEventListener("message", onMessage);
    worker.postMessage({ id, pattern, flags, text: testString } satisfies RegexRequest);

    return () => {
      clearTimeout(timer);
      worker.removeEventListener("message", onMessage);
      // Input changed while this one was still running: drop it rather than queue behind it.
      if (pending) stop();
    };
  }, [pattern, flags, testString]);

  useEffect(() => () => workerRef.current?.terminate(), []);

  const { matches, segments, error } = result;

  const handleCopyMatches = () => {
    if (matches.length > 0) {
      navigator.clipboard.writeText(matches.join("\n"));
    }
  };

  const handleClearInput = () => {
    setTestString("");
  };

  const handleReset = () => {
    setPattern("");
    setFlags("g");
    setTestString("");
  };

  const toggleFlag = (flag: string) => {
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, "") : prev + flag));
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <Toolbar
        onCopy={handleCopyMatches}
        onClear={handleClearInput}
        onAction={handleReset}
        actionLabel="Reset"
        status={
          error ? "Invalid Regex" : matches.length > 0 ? `${matches.length} matches` : "Ready"
        }
      >
        <div className="flex items-center gap-1.5 ml-2">
          <div className="flex items-center p-0.5 bg-muted/30 rounded-md border border-border/50">
            {["g", "i", "m"].map((f) => (
              <button
                type="button"
                key={f}
                onClick={() => toggleFlag(f)}
                className={cn(
                  "px-2 py-0.5 text-[10px] font-bold rounded-sm transition-all uppercase",
                  flags.includes(f)
                    ? "bg-background text-foreground shadow-sm ring-1 ring-border/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/20",
                )}
                title={f === "g" ? "Global" : f === "i" ? "Ignore case" : "Multiline"}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </Toolbar>

      <SplitPanel
        left={
          <div className="flex flex-col h-full bg-background">
            <div className="flex flex-col border-b border-border/50">
              <div className="px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 bg-muted/5">
                Regex Pattern
              </div>
              <div className="flex items-center px-4 py-3 gap-2 bg-background">
                <span className="text-muted-foreground font-mono text-lg">/</span>
                <input
                  type="text"
                  className="flex-1 bg-transparent border-0 focus:outline-none font-mono text-sm py-1 placeholder:text-muted-foreground/20"
                  placeholder="[a-z]+"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  spellCheck={false}
                />
                <span className="text-muted-foreground font-mono text-lg">/</span>
                <span className="text-primary font-mono text-sm font-bold min-w-[24px]">
                  {flags}
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <div className="px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 border-b border-border/50 bg-muted/5">
                Test String
              </div>
              <textarea
                className="flex-1 w-full p-4 bg-transparent resize-none border-0 focus:outline-none font-mono text-sm leading-relaxed placeholder:text-muted-foreground/20"
                placeholder="Paste your text here to test the regex..."
                value={testString}
                onChange={(e) => setTestString(e.target.value)}
                spellCheck={false}
              />
            </div>
          </div>
        }
        right={
          <div className="flex flex-col h-full bg-muted/5">
            <div className="px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 border-b border-border/50 bg-muted/5">
              Highlight Output
            </div>
            <div className="flex-1 relative overflow-auto font-mono text-sm leading-relaxed p-4 whitespace-pre-wrap break-all">
              {error ? (
                <div className="text-destructive/80 bg-destructive/10 p-3 rounded border border-destructive/20 animate-in fade-in duration-200">
                  <div className="font-bold text-[10px] uppercase mb-1">Invalid Regex</div>
                  {error}
                </div>
              ) : pattern ? (
                segments.map((seg, i) => (
                  <span
                    key={i}
                    className={cn(
                      seg.isMatch &&
                        "bg-primary/20 text-primary border-b border-primary/40 rounded-sm",
                    )}
                  >
                    {seg.text}
                  </span>
                ))
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground/20 italic select-none">
                  Enter a regex pattern to see highlights...
                </div>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}
