"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { attempt } from "@/db/schema";
import { getCurrentSession, requireAdmin, requireUser } from "@/lib/auth-server";
import { getExamSet } from "@/data/sets";
import { scoreExam } from "@/lib/scoring";
import { shuffleSeeded } from "@/lib/shuffle";
import type { ExamResult, OptionLetter } from "@/lib/types";

export async function startAttempt(setId: string) {
  const session = await requireUser();
  const set = getExamSet(setId);
  if (!set) throw new Error(`Unknown exam set: ${setId}`);

  const [row] = await db
    .insert(attempt)
    .values({
      userId: session.user.id,
      setId,
      questionOrder: [], // placeholder; computed from id seed below
    })
    .returning();

  // Use the row id as the deterministic shuffle seed so reload always
  // produces the same question order for this attempt.
  const order = shuffleSeeded(
    set.questions.map((q) => q.id),
    row.id,
  );

  await db
    .update(attempt)
    .set({ questionOrder: order })
    .where(eq(attempt.id, row.id));

  // NOTE: do NOT call revalidatePath here. This action is invoked from a
  // server-component render (`/exam/[setId]/page.tsx`), and Next 16 forbids
  // revalidation during render. The dashboard's server component already
  // re-runs its DB query on every navigation (no cache wrapper), so it picks
  // up the new attempt the next time the user visits it. After completion,
  // submitAttempt() — which is called from a user-triggered transition, not
  // a render — does the revalidate.
  redirect(`/exam/${encodeURIComponent(setId)}/${row.id}`);
}

export async function saveProgress(input: {
  attemptId: string;
  answers: Record<number, OptionLetter>;
  flagged: number[];
}) {
  const session = await requireUser();
  const [row] = await db
    .select()
    .from(attempt)
    .where(eq(attempt.id, input.attemptId))
    .limit(1);
  if (!row || row.userId !== session.user.id) throw new Error("Not found");
  if (row.completedAt) return { ok: false, reason: "already-completed" as const };

  await db
    .update(attempt)
    .set({ answers: input.answers, flagged: input.flagged })
    .where(eq(attempt.id, input.attemptId));
  return { ok: true };
}

export async function submitAttempt(input: {
  attemptId: string;
  answers: Record<number, OptionLetter>;
  flagged: number[];
}) {
  const session = await requireUser();
  const [row] = await db
    .select()
    .from(attempt)
    .where(eq(attempt.id, input.attemptId))
    .limit(1);
  if (!row || row.userId !== session.user.id) throw new Error("Not found");
  if (row.completedAt) {
    revalidatePath(`/results/${row.id}`);
    return { ok: true, attemptId: row.id };
  }

  const set = getExamSet(row.setId);
  if (!set) throw new Error(`Unknown exam set: ${row.setId}`);

  const result: ExamResult = {
    setId: row.setId,
    answers: input.answers,
    flagged: input.flagged,
    startTime: row.startedAt.getTime(),
    endTime: Date.now(),
  };
  const summary = scoreExam(set, result);

  const timeSpentSecs = Math.max(
    0,
    Math.floor((Date.now() - row.startedAt.getTime()) / 1000),
  );

  await db
    .update(attempt)
    .set({
      answers: input.answers,
      flagged: input.flagged,
      completedAt: new Date(),
      scaledScore: summary.scaled,
      correctCount: summary.correct,
      totalCount: summary.total,
      passed: summary.passed,
      timeSpentSecs,
    })
    .where(eq(attempt.id, input.attemptId));

  revalidatePath("/dashboard");
  revalidatePath(`/results/${row.id}`);
  revalidatePath("/admin");
  return { ok: true, attemptId: row.id };
}

export async function getAttempt(attemptId: string) {
  const session = await getCurrentSession();
  if (!session?.user) return null;

  const [row] = await db
    .select()
    .from(attempt)
    .where(eq(attempt.id, attemptId))
    .limit(1);
  if (!row) return null;

  const isOwner = row.userId === session.user.id;
  const isAdmin = session.user.role === "admin";
  if (!isOwner && !isAdmin) return null;
  return row;
}

export async function getMyAttempts() {
  const session = await requireUser();
  return db
    .select()
    .from(attempt)
    .where(eq(attempt.userId, session.user.id))
    .orderBy(desc(attempt.startedAt));
}

export async function getMyCompletedAttempts(setId?: string) {
  const session = await requireUser();
  const where = setId
    ? and(
        eq(attempt.userId, session.user.id),
        eq(attempt.setId, setId),
        isNotNull(attempt.completedAt),
      )
    : and(
        eq(attempt.userId, session.user.id),
        isNotNull(attempt.completedAt),
      );
  return db.select().from(attempt).where(where).orderBy(desc(attempt.completedAt));
}

/* ─────────────── Admin queries ─────────────── */

export async function adminGetAllAttempts(limit = 200) {
  await requireAdmin();
  return db.select().from(attempt).orderBy(desc(attempt.startedAt)).limit(limit);
}

export async function adminGetUserAttempts(userId: string) {
  await requireAdmin();
  return db
    .select()
    .from(attempt)
    .where(eq(attempt.userId, userId))
    .orderBy(desc(attempt.startedAt));
}
