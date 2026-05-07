"use client";

import { cn } from "@/lib/utils";
import type { OptionLetter } from "@/lib/types";

interface ProgressMapProps {
  total: number;
  currentIdx: number;
  answers: Record<number, OptionLetter>;
  flagged: Set<number>;
  questionIds: number[];
  answeredCount: number;
  flaggedCount: number;
  unansweredCount: number;
  onJump: (idx: number) => void;
}

export function ProgressMap({
  total,
  currentIdx,
  answers,
  flagged,
  questionIds,
  answeredCount,
  flaggedCount,
  unansweredCount,
  onJump,
}: ProgressMapProps) {
  return (
    <div className="relative rounded-md border bg-card p-4 sm:p-5">
      <span className="absolute -top-2.5 left-3 bg-background px-1.5 font-mono text-[0.6rem] font-semibold tracking-[0.22em] text-primary uppercase">
        ▍ Map / {total}
      </span>

      <div className="mt-1 grid grid-cols-10 gap-1.5">
        {Array.from({ length: total }, (_, i) => {
          const id = questionIds[i];
          const isCurrent = i === currentIdx;
          const isFlagged = flagged.has(id);
          const isAnswered = !!answers[id];

          return (
            <button
              key={i}
              onClick={() => onJump(i)}
              title={`Q${i + 1}`}
              aria-label={`Go to question ${i + 1}`}
              className={cn(
                "aspect-square rounded-[3px] border transition-transform hover:scale-110 hover:border-foreground hover:z-10",
                isCurrent &&
                  "border-primary bg-primary ring-2 ring-primary/40",
                !isCurrent && isFlagged &&
                  "border-amber-500 bg-amber-500 dark:border-amber-400 dark:bg-amber-400",
                !isCurrent && !isFlagged && isAnswered &&
                  "border-foreground bg-foreground",
                !isCurrent && !isFlagged && !isAnswered &&
                  "border-border bg-muted/40",
              )}
            />
          );
        })}
      </div>

      <ul className="mt-4 flex flex-col gap-1.5 border-t pt-3 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-muted-foreground">
        <Legend swatchClass="bg-foreground border-foreground" label={`${answeredCount} answered`} />
        <Legend swatchClass="bg-amber-500 border-amber-500 dark:bg-amber-400 dark:border-amber-400" label={`${flaggedCount} flagged`} />
        <Legend swatchClass="bg-muted/40" label={`${unansweredCount} unanswered`} />
      </ul>
    </div>
  );
}

function Legend({ swatchClass, label }: { swatchClass: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={cn("inline-block h-2.5 w-2.5 border", swatchClass)} />
      <span>{label}</span>
    </li>
  );
}
