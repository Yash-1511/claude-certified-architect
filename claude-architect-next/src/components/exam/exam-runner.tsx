"use client";

import { useEffect, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { ScenarioPanel } from "./scenario-panel";
import { QuestionCard } from "./question-card";
import { ProgressMap } from "./progress-map";
import { Timer } from "./timer";
import { useExamRunner } from "@/hooks/use-exam-runner";
import { saveProgress, submitAttempt } from "@/server/attempts";
import { cn } from "@/lib/utils";
import type { ExamSet, OptionLetter } from "@/lib/types";

interface ExamRunnerProps {
  set: ExamSet;
  attemptId: string;
  questionOrder: number[];
  initialAnswers: Record<number, OptionLetter>;
  initialFlagged: number[];
  initialSecondsRemaining: number;
}

export function ExamRunner({
  set,
  attemptId,
  questionOrder,
  initialAnswers,
  initialFlagged,
  initialSecondsRemaining,
}: ExamRunnerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const { state, controls, ordered, setOnTimeout, snapshot } = useExamRunner({
    set,
    questionOrder,
    initialAnswers,
    initialFlagged,
    initialSecondsRemaining,
    onAutoSave: (snap) => {
      saveProgress({ attemptId, ...snap }).catch(() => {
        /* swallow — non-critical */
      });
    },
  });

  const handleSubmit = (auto = false) => {
    const snap = snapshot();
    if (!auto && state.unansweredCount > 0) {
      const ok = window.confirm(
        `${state.unansweredCount} question(s) unanswered.\n\nSubmit anyway? Unanswered are marked incorrect.`,
      );
      if (!ok) return;
    }
    startTransition(async () => {
      await submitAttempt({ attemptId, ...snap });
      router.replace(`/results/${attemptId}`);
    });
  };

  useEffect(() => {
    setOnTimeout(() => handleSubmit(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isFlagged = state.current
    ? state.flagged.has(state.current.id)
    : false;

  const questionIds = useMemo(() => ordered.map((q) => q.id), [ordered]);

  if (!state.current) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        No questions in this attempt.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        label="Examination Live"
        beforeUser={
          <>
            <Timer secs={state.timerSecs} tone={state.timerTone} />
            <Button
              size="sm"
              onClick={() => handleSubmit(false)}
              disabled={pending}
              className="hidden sm:inline-flex"
            >
              Submit
            </Button>
          </>
        }
      />

      <main
        className={cn(
          "mx-auto w-full max-w-6xl flex-1 px-4 pb-32 pt-8 sm:px-6 sm:pt-10",
          "grid items-start gap-y-5 gap-x-10",
          "lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-[auto_1fr]",
        )}
      >
        <div className="lg:col-start-1 lg:row-start-1 lg:row-end-3">
          <QuestionCard
            question={state.current}
            index={state.currentIdx}
            total={ordered.length}
            selected={state.answers[state.current.id]}
            onSelect={controls.selectAnswer}
          />
        </div>

        <div className="lg:col-start-2 lg:row-start-1 lg:sticky lg:top-20">
          <ScenarioPanel
            title={state.current.scenario}
            body={state.current.scenarioContext}
          />
        </div>

        <div className="lg:col-start-2 lg:row-start-2 lg:sticky lg:top-[420px] lg:self-start">
          <ProgressMap
            total={ordered.length}
            currentIdx={state.currentIdx}
            answers={state.answers}
            flagged={state.flagged}
            questionIds={questionIds}
            answeredCount={state.answeredCount}
            flaggedCount={state.flaggedCount}
            unansweredCount={state.unansweredCount}
            onJump={controls.goTo}
          />
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-4 sm:gap-3 sm:px-6">
          <Button
            variant="outline"
            onClick={controls.prev}
            disabled={state.isFirst}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Prev
          </Button>
          <Button
            variant={isFlagged ? "default" : "outline"}
            onClick={controls.toggleFlag}
            className={cn(
              isFlagged &&
                "bg-amber-500 text-amber-950 hover:bg-amber-500/90 dark:bg-amber-400 dark:text-amber-950 dark:hover:bg-amber-400/90",
            )}
          >
            <Flag className="mr-1 h-4 w-4" />
            {isFlagged ? "Flagged" : "Flag"}
          </Button>
          {state.isLast ? (
            <Button onClick={() => handleSubmit(false)} disabled={pending}>
              {pending ? "Submitting…" : "Submit"}
              <Check className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={controls.next}>
              Next
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
