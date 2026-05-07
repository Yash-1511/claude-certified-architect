import Link from "next/link";
import { Activity, Award, CheckCircle2, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { adminGetOrgStats, adminListAttempts } from "@/server/admin";

function fmtDate(d: Date) {
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function fmtDuration(secs: number | null) {
  if (secs == null) return "—";
  const m = Math.floor(secs / 60);
  return `${m}m`;
}

export default async function AdminOverviewPage() {
  const [stats, recent] = await Promise.all([
    adminGetOrgStats(),
    adminListAttempts(10),
  ]);

  const passRate =
    stats.completedAttempts > 0
      ? Math.round((stats.passedAttempts / stats.completedAttempts) * 100)
      : null;

  return (
    <div className="space-y-10">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
          ▍ Org Overview
        </p>
        <h1 className="mt-2 text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Organisation snapshot.
        </h1>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Members"
          value={String(stats.totalUsers)}
          icon={<Users className="h-4 w-4" />}
        />
        <Stat
          label="Total Attempts"
          value={String(stats.totalAttempts)}
          icon={<Activity className="h-4 w-4" />}
        />
        <Stat
          label="Completed"
          value={String(stats.completedAttempts)}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <Stat
          label="Pass Rate"
          value={passRate != null ? `${passRate}%` : "—"}
          icon={<Award className="h-4 w-4" />}
          accent={passRate != null && passRate >= 50}
        />
      </section>

      {stats.avgScore != null && (
        <Card>
          <CardContent className="p-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Average Scaled Score
            </p>
            <p className="mt-1 text-5xl font-semibold tabular-nums tracking-tight">
              {Math.round(Number(stats.avgScore))}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Across {stats.completedAttempts} completed attempt
              {stats.completedAttempts === 1 ? "" : "s"}.
            </p>
          </CardContent>
        </Card>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            ▍ Recent Attempts
          </h2>
          <Link
            href="/admin/attempts"
            className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-primary hover:underline"
          >
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="rounded-md border border-dashed bg-card/40 p-12 text-center text-muted-foreground">
            No activity yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-md border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">When</th>
                  <th className="px-4 py-3 text-left">Member</th>
                  <th className="px-4 py-3 text-left">Set</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recent.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {fmtDate(a.startedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/users/${a.userId}`}
                        className="hover:text-primary hover:underline"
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

function Stat({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </p>
          <p
            className={
              "mt-1 text-3xl font-semibold tabular-nums tracking-tight " +
              (accent ? "text-primary" : "text-foreground")
            }
          >
            {value}
          </p>
        </div>
        <span className="text-muted-foreground">{icon}</span>
      </CardContent>
    </Card>
  );
}
