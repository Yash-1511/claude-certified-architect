import type { ExamSet, ExamSetIndexEntry } from "@/lib/types";
import { EXAM_SET as EXAM_SET_1 } from "@/data/exam-set-1";

const ALL_SETS: ExamSet[] = [EXAM_SET_1];

export const EXAM_SETS: ExamSetIndexEntry[] = ALL_SETS.map((s) => ({
  id: s.id,
  title: s.title,
  questions: s.questions.length,
  timeLimit: s.timeLimit,
}));

export function getExamSet(id: string): ExamSet | undefined {
  return ALL_SETS.find((s) => s.id === id);
}
