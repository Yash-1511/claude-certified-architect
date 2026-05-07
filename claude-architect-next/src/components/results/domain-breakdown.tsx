import { Progress } from "@/components/ui/progress";
import type { DomainStat } from "@/lib/scoring";

interface DomainBreakdownProps {
  stats: DomainStat[];
}

export function DomainBreakdown({ stats }: DomainBreakdownProps) {
  return (
    <ul className="divide-y">
      {stats.map((stat) => (
        <li
          key={stat.domain}
          className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-4 sm:grid-cols-[1fr_5rem_minmax(0,14rem)_3.5rem] sm:items-center"
        >
          <p className="text-base font-medium text-foreground">
            <span className="mr-2 font-mono text-xs text-muted-foreground">
              D{stat.domain}
            </span>
            {stat.name}
          </p>
          <p className="font-mono text-xs text-muted-foreground sm:text-right">
            {stat.correct}/{stat.total}
          </p>
          <div className="relative col-span-2 sm:col-span-1">
            <Progress value={stat.pct} className="h-1.5" />
            <span
              aria-hidden
              className="absolute top-[-3px] bottom-[-3px] w-px bg-foreground/30"
              style={{ left: "72%" }}
            />
          </div>
          <p className="text-right text-2xl font-semibold tabular-nums tracking-tight">
            {stat.pct}%
          </p>
        </li>
      ))}
    </ul>
  );
}
