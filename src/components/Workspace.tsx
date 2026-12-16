"use client";

import { type ComponentType, useState } from "react";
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

// Static imports on purpose: splitting per tool saved ~1.5% of the initial JS (most of it is
// the React/Next runtime), not worth a network round trip on the first switch to each tool.
const TOOL_COMPONENTS: Record<string, ComponentType> = {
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
  /** The route's page: its heading, visually hidden. */
  children?: React.ReactNode;
}

export function Workspace({ activeTool, children }: WorkspaceProps) {
  // Tools mount on first visit and then stay mounted (hidden), so input survives switching tools.
  // Mounting only the visited ones keeps each page's static HTML to its own tool.
  const [opened, setOpened] = useState<string[]>([activeTool]);
  if (!opened.includes(activeTool)) setOpened([...opened, activeTool]);

  return (
    <main className="flex-1 flex flex-col h-full bg-background overflow-hidden">
      {children}
      {opened.map((id) => {
        const Tool = TOOL_COMPONENTS[id];
        return (
          <div
            key={id}
            className={cn("flex-1 min-h-0 flex-col", id === activeTool ? "flex" : "hidden")}
          >
            <Tool />
          </div>
        );
      })}
    </main>
  );
}
