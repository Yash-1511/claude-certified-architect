import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { adminListAttempts } from "@/server/admin";

function fmtDate(d: Date | null) {
  return d
    ? d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : "—";
}

function fmtDuration(secs: number | null) {
  if (secs == null) return "—";
  const m = Math.floor(secs / 60);
  return `${m}m`;
}

export default async function AdminAttemptsPage() {
  const attempts = await adminListAttempts(500);

  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
          ▍ Attempts
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">
          All attempts ({attempts.length})
        </h1>
      </header>

      <div className="overflow-hidden rounded-md border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/30 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Started</th>
              <th className="px-4 py-3 text-left">Member</th>
              <th className="px-4 py-3 text-left">Set</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Score</th>
              <th className="px-4 py-3 text-right">Correct</th>
              <th className="px-4 py-3 text-right">Time</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {attempts.map((a) => (
              <tr key={a.id} className="hover:bg-accent/40">
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                  {fmtDate(a.startedAt)}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/users/${a.userId}`}
                    className="hover:text-primary"
                  >
                    <div>{a.userName}</div>
                    <div className="text-xs text-muted-foreground">
                      {a.userEmail}
                    </div>
                  </Link>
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
                  {a.correctCount != null && a.totalCount != null
                    ? `${a.correctCount}/${a.totalCount}`
                    : "—"}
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
            {attempts.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No attempts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
