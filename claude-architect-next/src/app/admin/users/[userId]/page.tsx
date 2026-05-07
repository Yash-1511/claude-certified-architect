import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { adminGetUserDetail } from "@/server/admin";

function fmtDate(d: Date | null) {
  return d
    ? d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : "—";
}

function fmtDuration(secs: number | null) {
  if (secs == null) return "—";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const data = await adminGetUserDetail(userId);
  if (!data) notFound();
  const { user: u, attempts } = data;

  const completed = attempts.filter((a) => a.completedAt);
  const best =
    completed.length > 0
      ? Math.max(...completed.map((a) => a.scaledScore ?? 0))
      : null;
  const avg =
    completed.length > 0
      ? Math.round(
          completed.reduce((acc, a) => acc + (a.scaledScore ?? 0), 0) /
            completed.length,
        )
      : null;

  return (
    <div className="space-y-8">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All users
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
            ▍ Member
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            {u.name}
          </h1>
          <p className="mt-1 text-muted-foreground">{u.email}</p>
        </div>
        <div className="flex gap-2">
          {u.role === "admin" ? (
            <Badge className="bg-primary/15 text-primary hover:bg-primary/20">
              Admin
            </Badge>
          ) : (
            <Badge variant="secondary">User</Badge>
          )}
          {u.banned && <Badge variant="destructive">Banned</Badge>}
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Attempts" value={String(attempts.length)} />
        <Stat label="Best Score" value={best != null ? String(best) : "—"} />
        <Stat label="Avg Score" value={avg != null ? String(avg) : "—"} />
      </section>

      <section>
        <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
          ▍ Attempt History ({attempts.length})
        </h2>
        {attempts.length === 0 ? (
          <p className="rounded-md border border-dashed bg-card/40 p-12 text-center text-muted-foreground">
            This user hasn’t taken any exams yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-md border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Started</th>
                  <th className="px-4 py-3 text-left">Set</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3 text-right">Time</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {fmtDate(a.startedAt)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{a.setId}</td>
                    <td className="px-4 py-3">
                      {!a.completedAt ? (
                        <Badge variant="secondary">In progress</Badge>
                      ) : a.passed ? (
                        <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400">
                          Passed
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Failed</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {a.scaledScore ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-muted-foreground tabular-nums">
                      {fmtDuration(a.timeSpentSecs)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {a.completedAt && (
                        <Link
                          href={`/results/${a.id}`}
                          className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-primary hover:underline"
                        >
                          View →
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
