"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ExamSet, OptionLetter, Question } from "@/lib/types";

export interface ExamRunnerState {
  currentIdx: number;
  current: Question;
  answers: Record<number, OptionLetter>;
  flagged: Set<number>;
  timerSecs: number;
  isLast: boolean;
  isFirst: boolean;
  answeredCount: number;
  flaggedCount: number;
  unansweredCount: number;
  timerTone: "green" | "orange" | "red";
}

export interface ExamRunnerControls {
  selectAnswer: (letter: OptionLetter) => void;
  toggleFlag: () => void;
  goTo: (idx: number) => void;
  next: () => void;
  prev: () => void;
}

export interface UseExamRunnerOptions {
  set: ExamSet;
  /** Question ids in display order (already shuffled). */
  questionOrder: number[];
  /** Already-recorded answers (resume case). */
  initialAnswers?: Record<number, OptionLetter>;
  /** Already-flagged ids (resume case). */
  initialFlagged?: number[];
  /** Seconds remaining on the clock (server-computed). */
  initialSecondsRemaining: number;
  /** Auto-save callback fired on debounce. */
  onAutoSave?: (snapshot: {
    answers: Record<number, OptionLetter>;
    flagged: number[];
  }) => void;
}

export function useExamRunner({
  set,
  questionOrder,
  initialAnswers = {},
  initialFlagged = [],
  initialSecondsRemaining,
  onAutoSave,
}: UseExamRunnerOptions) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] =
    useState<Record<number, OptionLetter>>(initialAnswers);
  const [flagged, setFlagged] = useState<Set<number>>(
    () => new Set(initialFlagged),
  );
  const [timerSecs, setTimerSecs] = useState(
    Math.max(0, initialSecondsRemaining),
  );

  // Map question id → question for O(1) lookup
  const byId = useMemo(() => {
    const m = new Map<number, Question>();
    for (const q of set.questions) m.set(q.id, q);
    return m;
  }, [set.questions]);

  const ordered = useMemo(
    () =>
      questionOrder
        .map((id) => byId.get(id))
        .filter((q): q is Question => !!q),
    [questionOrder, byId],
  );

  const current = ordered[currentIdx];
  const isLast = currentIdx === ordered.length - 1;
  const isFirst = currentIdx === 0;

  const counts = useMemo(() => {
    let answered = 0,
      flag = 0,
      unanswered = 0;
    for (const q of ordered) {
      const isFlagged = flagged.has(q.id);
      const isAnswered = !!answers[q.id];
      if (isFlagged) flag++;
      else if (isAnswered) answered++;
      else unanswered++;
    }
    return { answered, flag, unanswered };
  }, [ordered, answers, flagged]);

  // Tick
  useEffect(() => {
    if (timerSecs <= 0) return;
    const t = setInterval(() => setTimerSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [timerSecs]);

  // Timeout callback
  const onTimeoutRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (timerSecs === 0 && onTimeoutRef.current) onTimeoutRef.current();
  }, [timerSecs]);
  const setOnTimeout = useCallback((fn: () => void) => {
    onTimeoutRef.current = fn;
  }, []);

  // Debounced auto-save
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queueSave = useCallback(
    (next: {
      answers: Record<number, OptionLetter>;
      flagged: Set<number>;
    }) => {
      if (!onAutoSave) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        onAutoSave({
          answers: next.answers,
          flagged: Array.from(next.flagged),
        });
      }, 600);
    },
    [onAutoSave],
  );

  const timerTone: "green" | "orange" | "red" =
    timerSecs > 600 ? "green" : timerSecs > 120 ? "orange" : "red";

  const selectAnswer = useCallback(
    (letter: OptionLetter) => {
      setAnswers((a) => {
        const next = { ...a, [current.id]: letter };
        queueSave({ answers: next, flagged });
        return next;
      });
    },
    [current?.id, flagged, queueSave],
  );

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(current.id)) next.delete(current.id);
      else next.add(current.id);
      queueSave({ answers, flagged: next });
      return next;
    });
  }, [current?.id, answers, queueSave]);

  const goTo = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= ordered.length) return;
      setCurrentIdx(idx);
    },
    [ordered.length],
  );

  const next = useCallback(() => goTo(currentIdx + 1), [currentIdx, goTo]);
  const prev = useCallback(() => goTo(currentIdx - 1), [currentIdx, goTo]);

  const state: ExamRunnerState = {
    currentIdx,
    current,
    answers,
    flagged,
    timerSecs,
    isLast,
    isFirst,
    answeredCount: counts.answered,
    flaggedCount: counts.flag,
    unansweredCount: counts.unanswered,
    timerTone,
  };

  const controls: ExamRunnerControls = {
    selectAnswer,
    toggleFlag,
    goTo,
    next,
    prev,
  };

  return {
    state,
    controls,
    ordered,
    setOnTimeout,
    snapshot: () => ({ answers, flagged: Array.from(flagged) }),
  };
}

export function formatTimer(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
