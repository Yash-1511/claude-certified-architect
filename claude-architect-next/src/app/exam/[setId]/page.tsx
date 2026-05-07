import { startAttempt } from "@/server/attempts";
import { requireUser } from "@/lib/auth-server";

// Hitting /exam/[setId] always starts a NEW attempt and redirects to
// /exam/[setId]/[attemptId]. Uses a server action so the redirect happens
// after the row insert.
export default async function NewAttemptPage({
  params,
}: {
  params: Promise<{ setId: string }>;
}) {
  await requireUser();
  const { setId } = await params;
  await startAttempt(decodeURIComponent(setId));
  // startAttempt redirects; this is unreachable but keeps types happy.
  return null;
}
