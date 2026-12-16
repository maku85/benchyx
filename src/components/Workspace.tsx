"use client";

import type { ComponentType } from "react";
import { cn } from "@/lib/utils";
import { ColorTool } from "@/tools/color/ColorTool";
import { DiffTool } from "@/tools/diff/DiffTool";
import { EncodeTool } from "@/tools/encode/EncodeTool";
import { HashTool } from "@/tools/hash/HashTool";
import { JsonTool } from "@/tools/json/JsonTool";
import { JwtTool } from "@/tools/jwt/JwtTool";
import { NumberBaseTool } from "@/tools/numberbase/NumberBaseTool";
import { RegexTool } from "@/tools/regex/RegexTool";
import { TimeTool } from "@/tools/time/TimeTool";
import { UuidTool } from "@/tools/uuid/UuidTool";

const TOOLS: Record<string, ComponentType> = {
  json: JsonTool,
  jwt: JwtTool,
  encode: EncodeTool,
  time: TimeTool,
  diff: DiffTool,
  regex: RegexTool,
  uuid: UuidTool,
  hash: HashTool,
  color: ColorTool,
  numberbase: NumberBaseTool,
};

interface WorkspaceProps {
  activeTool: string;
}

export function Workspace({ activeTool }: WorkspaceProps) {
  return (
    <main className="flex-1 flex flex-col h-full bg-background overflow-hidden">
      {/* Every tool stays mounted, so its input survives switching to another tool and back. */}
      {Object.entries(TOOLS).map(([id, Tool]) => (
        <div
          key={id}
          className={cn("flex-1 min-h-0 flex-col", id === activeTool ? "flex" : "hidden")}
        >
          <Tool />
        </div>
      ))}
    </main>
  );
}
