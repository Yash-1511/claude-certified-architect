"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScenarioPanelProps {
  title: string;
  body: string;
}

export function ScenarioPanel({ title, body }: ScenarioPanelProps) {
  const [open, setOpen] = React.useState(true);

  return (
    <div className="relative rounded-md border-l-2 border-l-primary bg-card">
      <span className="absolute -top-2.5 left-3 bg-background px-1.5 font-mono text-[0.6rem] font-semibold tracking-[0.22em] text-primary uppercase">
        ▍ Scenario
      </span>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start justify-between gap-3 rounded-md p-4 pt-5 text-left transition-colors hover:bg-accent/40"
        aria-expanded={open}
      >
        <h3 className="flex-1 text-[0.95rem] font-semibold leading-snug tracking-tight">
          {title}
        </h3>
        <ChevronDown
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0 text-primary transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div className="border-t px-4 pb-5 pt-3 text-[0.92rem] leading-relaxed text-foreground/90">
          {body}
        </div>
      )}
    </div>
  );
}
