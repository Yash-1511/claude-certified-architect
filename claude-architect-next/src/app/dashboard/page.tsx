import Link from "next/link";
import { ArrowRight, Award, Clock, RefreshCw, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EXAM_SETS } from "@/data/sets";
import { getMyAttempts } from "@/server/attempts";
import { requireUser } from "@/lib/auth-server";

function fmtDate(d: Date) {
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function fmtDuration(secs: number | null) {
  if (secs == null) return "—";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

export default async function DashboardPage() {
  const session = await requireUser();
  const attempts = await getMyAttempts();

  const completed = attempts.filter((a) => a.completedAt);
  const passes = completed.filter((a) => a.passed).length;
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
    <div className="flex min-h-screen flex-col">
      <SiteHeader label="Dashboard" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            ▍ Welcome back, {session.user.name?.split(" ")[0] ?? "engineer"}
          </p>
          <h1 className="mt-2 text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Continue your CCAF practice.
          </h1>
        </header>

        {/* Stat strip */}
        <section className="mb-10 grid gap-4 sm:grid-cols-4">
          <StatCard label="Attempts" value={String(attempts.length)} icon={<RefreshCw className="h-4 w-4" />} />
          <StatCard label="Completed" value={String(completed.length)} icon={<Sparkles className="h-4 w-4" />} />
          <StatCard label="Best Score" value={best != null ? String(best) : "—"} icon={<Award className="h-4 w-4" />} accent={best != null && best >= 720} />
          <StatCard label="Avg Score" value={avg != null ? String(avg) : "—"} icon={<Clock className="h-4 w-4" />} />
        </section>

        {/* Available exams */}
        <section className="mb-12">
          <h2 className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            ▍ 01 // Available Sets
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {EXAM_SETS.map((set, idx) => (
              <Card
                key={set.id}
                className="group relative overflow-hidden transition-all hover:border-primary hover:shadow-lg"
              >
                <div className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                <CardHeader>
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                    Set № {String(idx + 1).padStart(2, "0")}
                  </p>
                  <CardTitle className="text-2xl font-semibold tracking-tight">
                    {set.title}
                  </CardTitle>
                  <CardDescription>
                    {set.questions} items · {set.timeLimit} min · 5 domains
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Separator />
                  <Link
                    href={`/exam/${encodeURIComponent(set.id)}`}
                    className={buttonVariants({
                      size: "lg",
                      className: "w-full",
                    })}
                  >
                    Start New Attempt
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Attempt history */}
        <section>
          <h2 className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            ▍ 02 // Your Attempts
          </h2>
          {attempts.length === 0 ? (
            <p className="rounded-md border border-dashed bg-card/40 p-12 text-center text-muted-foreground">
              No attempts yet — start one above to see your history here.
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
                  {attempts.map((a) => {
                    const inProgress = !a.completedAt;
                    return (
                      <tr key={a.id}>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {fmtDate(a.startedAt)}
                        </td>
                        <td className="px-4 py-3">{a.setId}</td>
                        <td className="px-4 py-3">
                          {inProgress ? (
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
                          {inProgress ? (
                            <Link
                              href={`/exam/${encodeURIComponent(a.setId)}/${a.id}`}
                              className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-primary hover:underline"
                            >
                              Resume →
                            </Link>
                          ) : (
                            <Link
                              href={`/results/${a.id}`}
                              className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-primary hover:underline"
                            >
                              View →
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({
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
