"use client";

import { useState } from "react";
import { ChevronDown, Flag } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ExamSet, ExamResult, OptionLetter } from "@/lib/types";

interface ReviewListProps {
  set: ExamSet;
  result: ExamResult;
}

const LETTERS: OptionLetter[] = ["A", "B", "C", "D"];

export function ReviewList({ set, result }: ReviewListProps) {
  const [filter, setFilter] = useState<"all" | "wrong" | "flagged">("all");
  const [expanded, setExpanded] = useState<number | null>(null);

  const flaggedSet = new Set(result.flagged);

  const wrongCount = set.questions.filter(
    (q) => result.answers[q.id] !== q.correct,
  ).length;
  const flaggedCount = result.flagged.length;

  const filtered = set.questions.filter((q) => {
    if (filter === "wrong") return result.answers[q.id] !== q.correct;
    if (filter === "flagged") return flaggedSet.has(q.id);
    return true;
  });

  return (
    <div>
      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as typeof filter)}
        className="mb-6"
      >
        <TabsList>
          <TabsTrigger value="all">All ({set.questions.length})</TabsTrigger>
          <TabsTrigger value="wrong">Wrong ({wrongCount})</TabsTrigger>
          <TabsTrigger value="flagged">Flagged ({flaggedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <p className="rounded-md border border-dashed p-12 text-center text-muted-foreground">
          No questions match this filter.
        </p>
      ) : (
        <div className="divide-y rounded-md border bg-card">
          {filtered.map((q) => {
            const userAnswer = result.answers[q.id];
            const isCorrect = userAnswer === q.correct;
            const isSkipped = !userAnswer;
            const isFlagged = flaggedSet.has(q.id);
            const isOpen = expanded === q.id;

            return (
              <div key={q.id} className="px-5 py-4 sm:px-6 sm:py-5">
                <button
                  className="flex w-full items-start justify-between gap-4 text-left"
                  onClick={() => setExpanded(isOpen ? null : q.id)}
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 flex-1">
                    <p className="mb-1.5 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                      Q{q.id} · D{q.domain} · {q.scenario}
                    </p>
                    <p className="line-clamp-2 text-[0.95rem] font-medium leading-snug text-foreground sm:line-clamp-none">
                      {q.question}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    {isSkipped ? (
                      <Badge variant="secondary">Skipped</Badge>
                    ) : isCorrect ? (
                      <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400">
                        Correct ({userAnswer})
                      </Badge>
                    ) : (
                      <>
                        <Badge variant="destructive">Your: {userAnswer}</Badge>
                        <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400">
                          Ans: {q.correct}
                        </Badge>
                      </>
                    )}
                    {isFlagged && (
                      <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-400">
                        <Flag className="mr-1 h-3 w-3" />
                        Flagged
                      </Badge>
                    )}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-4 space-y-4 border-t pt-4">
                    <ul className="space-y-1.5">
                      {LETTERS.map((letter) => {
                        const isCorrectChoice = letter === q.correct;
                        const isUserWrong =
                          !isCorrect && letter === userAnswer;
                        return (
                          <li
                            key={letter}
                            className={cn(
                              "flex items-start gap-3 rounded-md border-l-[3px] border-transparent bg-background p-3 text-sm leading-relaxed",
                              isCorrectChoice &&
                                "border-l-emerald-600 bg-emerald-500/10",
                              isUserWrong &&
                                "border-l-destructive bg-destructive/10 line-through decoration-destructive/40",
                            )}
                          >
                            <span className="font-mono text-xs font-bold text-muted-foreground">
                              {letter}.
                            </span>
                            <span className="flex-1">{q.options[letter]}</span>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="rounded-md border border-l-[3px] border-l-primary bg-background p-4">
                      <p className="mb-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-primary">
                        ▍ Rationale
                      </p>
                      <p className="text-[0.93rem] leading-relaxed text-foreground/90">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
