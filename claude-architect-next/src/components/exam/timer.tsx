"use client";

import { cn } from "@/lib/utils";
import { formatTimer } from "@/hooks/use-exam-runner";

interface TimerProps {
  secs: number;
  tone: "green" | "orange" | "red";
}

export function Timer({ secs, tone }: TimerProps) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center gap-1.5 border bg-card px-3 py-2 font-mono text-sm font-medium tabular-nums",
        "rounded-md",
        tone === "green" && "border-border text-foreground",
        tone === "orange" &&
          "border-amber-500 text-amber-700 dark:text-amber-400 dark:border-amber-400",
        tone === "red" &&
          "border-destructive bg-destructive/15 text-destructive animate-pulse",
      )}
      aria-live="polite"
      aria-label={`Time remaining ${formatTimer(secs)}`}
    >
      <span className="font-bold text-primary">T-</span>
      <span>{formatTimer(secs)}</span>
    </div>
  );
}
