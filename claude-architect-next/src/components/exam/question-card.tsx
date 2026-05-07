"use client";

import { cn } from "@/lib/utils";
import type { OptionLetter, Question } from "@/lib/types";

const LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  selected?: OptionLetter;
  onSelect: (letter: OptionLetter) => void;
}

export function QuestionCard({
  question,
  index,
  total,
  selected,
  onSelect,
}: QuestionCardProps) {
  return (
    <article className="relative rounded-lg border bg-card p-6 shadow-sm sm:p-8">
      <span className="pointer-events-none absolute left-0 top-0 h-8 w-8 border-l-2 border-t-2 border-primary" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-primary" />

      <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-dashed pb-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
        <span className="text-foreground">
          Q.{String(index + 1).padStart(2, "0")} / {total}
        </span>
        <span>·</span>
        <span>
          Domain {question.domain}: {question.domainName}
        </span>
        <span>·</span>
        <span>Task {question.taskStatement}</span>
      </p>

      <h2 className="mb-7 max-w-[62ch] text-[1.18rem] font-medium leading-relaxed tracking-tight text-foreground sm:text-[1.22rem]">
        {question.question}
      </h2>

      <ul className="flex flex-col gap-2">
        {LETTERS.map((letter) => {
          const isSelected = selected === letter;
          return (
            <li key={letter}>
              <button
                onClick={() => onSelect(letter)}
                className={cn(
                  "group relative flex w-full items-start gap-4 rounded-md border bg-background p-4 text-left transition-all",
                  "hover:border-foreground/40 hover:bg-accent/40",
                  isSelected &&
                    "border-primary bg-primary/10 hover:bg-primary/15",
                )}
                aria-pressed={isSelected}
              >
                <span
                  className={cn(
                    "absolute inset-y-0 left-0 w-0 rounded-l-md bg-primary transition-all",
                    isSelected ? "w-1" : "group-hover:w-0.5",
                  )}
                />
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border bg-card font-mono text-sm font-semibold transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground group-hover:border-foreground/40 group-hover:text-foreground",
                  )}
                >
                  {letter}
                </span>
                <span className="flex-1 pt-1 text-[1.02rem] leading-relaxed text-foreground">
                  {question.options[letter]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
