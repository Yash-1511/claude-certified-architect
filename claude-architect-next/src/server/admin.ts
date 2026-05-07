"use server";

import { count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { attempt, user } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-server";

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  role: string | null;
  banned: boolean | null;
  createdAt: Date;
  attemptCount: number;
  completedCount: number;
  bestScaledScore: number | null;
  lastAttemptAt: Date | null;
}

export async function adminListUsers(): Promise<AdminUserSummary[]> {
  await requireAdmin();
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      createdAt: user.createdAt,
      attemptCount: count(attempt.id).as("attemptCount"),
      completedCount: sql<number>`count(${attempt.completedAt})`.as("completedCount"),
      bestScaledScore: sql<number | null>`max(${attempt.scaledScore})`.as("bestScaledScore"),
      lastAttemptAt: sql<Date | null>`max(${attempt.startedAt})`.as("lastAttemptAt"),
    })
    .from(user)
    .leftJoin(attempt, eq(attempt.userId, user.id))
    .groupBy(user.id)
    .orderBy(desc(user.createdAt));
  return rows;
}

export interface AdminAttemptRow {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  setId: string;
  startedAt: Date;
  completedAt: Date | null;
  scaledScore: number | null;
  correctCount: number | null;
  totalCount: number | null;
  passed: boolean | null;
  timeSpentSecs: number | null;
}

export async function adminListAttempts(limit = 200): Promise<AdminAttemptRow[]> {
  await requireAdmin();
  const rows = await db
    .select({
      id: attempt.id,
      userId: attempt.userId,
      userName: user.name,
      userEmail: user.email,
      setId: attempt.setId,
      startedAt: attempt.startedAt,
      completedAt: attempt.completedAt,
      scaledScore: attempt.scaledScore,
      correctCount: attempt.correctCount,
      totalCount: attempt.totalCount,
      passed: attempt.passed,
      timeSpentSecs: attempt.timeSpentSecs,
    })
    .from(attempt)
    .innerJoin(user, eq(user.id, attempt.userId))
    .orderBy(desc(attempt.startedAt))
    .limit(limit);
  return rows;
}

export async function adminGetOrgStats() {
  await requireAdmin();
  const [stats] = await db
    .select({
      totalUsers: sql<number>`count(distinct ${user.id})`.as("totalUsers"),
      totalAttempts: sql<number>`count(${attempt.id})`.as("totalAttempts"),
      completedAttempts: sql<number>`count(${attempt.completedAt})`.as("completedAttempts"),
      passedAttempts: sql<number>`count(${attempt.id}) filter (where ${attempt.passed} = true)`.as("passedAttempts"),
      avgScore: sql<number | null>`avg(${attempt.scaledScore}) filter (where ${attempt.scaledScore} is not null)`.as("avgScore"),
    })
    .from(user)
    .leftJoin(attempt, eq(attempt.userId, user.id));
  return stats;
}

export async function adminGetUserDetail(userId: string) {
  await requireAdmin();
  const [u] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  if (!u) return null;
  const attempts = await db
    .select()
    .from(attempt)
    .where(eq(attempt.userId, userId))
    .orderBy(desc(attempt.startedAt));
  return { user: u, attempts };
}
