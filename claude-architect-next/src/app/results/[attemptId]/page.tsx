import { notFound } from "next/navigation";
import { ResultsView } from "@/components/results/results-view";
import { getExamSet } from "@/data/sets";
import { getAttempt } from "@/server/attempts";
import { requireUser } from "@/lib/auth-server";
import type { ExamResult } from "@/lib/types";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  await requireUser();
  const { attemptId } = await params;
  const att = await getAttempt(attemptId);
  if (!att) notFound();

  const set = getExamSet(att.setId);
  if (!set) notFound();

  if (!att.completedAt) {
    notFound();
  }

  const result: ExamResult = {
    setId: att.setId,
    answers: att.answers ?? {},
    flagged: att.flagged ?? [],
    startTime: att.startedAt.getTime(),
    endTime: att.completedAt.getTime(),
  };

  return <ResultsView set={set} result={result} />;
}
