import { notFound, redirect } from "next/navigation";
import { ExamRunner } from "@/components/exam/exam-runner";
import { getExamSet } from "@/data/sets";
import { getAttempt } from "@/server/attempts";
import { requireUser } from "@/lib/auth-server";

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ setId: string; attemptId: string }>;
}) {
  const session = await requireUser();
  const { setId: rawSet, attemptId } = await params;
  const setId = decodeURIComponent(rawSet);
  const set = getExamSet(setId);
  if (!set) notFound();

  const att = await getAttempt(attemptId);
  if (!att) notFound();
  if (att.userId !== session.user.id) {
    // Admins can view but should use /admin/attempts/[id] instead.
    redirect("/dashboard");
  }
  if (att.completedAt) redirect(`/results/${att.id}`);

  // Compute remaining seconds from the timer based on startedAt + timeLimit.
  const elapsed = Math.floor(
    (Date.now() - att.startedAt.getTime()) / 1000,
  );
  const total = set.timeLimit * 60;
  const remaining = Math.max(0, total - elapsed);

  return (
    <ExamRunner
      set={set}
      attemptId={att.id}
      questionOrder={att.questionOrder ?? []}
      initialAnswers={att.answers ?? {}}
      initialFlagged={att.flagged ?? []}
      initialSecondsRemaining={remaining}
    />
  );
}
