"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Workspace } from "@/components/Workspace";
import { toolIdFromPathname } from "@/tools/registry";

/** Lives in the root layout, so it stays mounted (with every tool's input) across tool routes. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const activeTool = toolIdFromPathname(usePathname());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col md:flex-row h-full min-h-full overflow-hidden relative">
      {/* Mobile Header */}
      <header className="flex md:hidden items-center px-4 h-14 border-b border-border bg-background z-20">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSidebarOpen(true)}
          className="mr-2"
          aria-label="Open menu"
          aria-expanded={isSidebarOpen}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <span className="font-bold text-lg tracking-tight">Benchyx</span>
      </header>

      <Sidebar
        activeTool={activeTool}
        onNavigate={() => setIsSidebarOpen(false)}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <Workspace activeTool={activeTool}>{children}</Workspace>
    </div>
  );
}
