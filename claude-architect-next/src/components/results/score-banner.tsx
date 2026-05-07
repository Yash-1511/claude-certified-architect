import { cn } from "@/lib/utils";
import type { ScoreSummary } from "@/lib/scoring";

interface ScoreBannerProps {
  summary: ScoreSummary;
}

export function ScoreBanner({ summary }: ScoreBannerProps) {
  const { scaled, passed, correct, total, threshold, scaleMin, scaleMax } =
    summary;
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border bg-card p-8 sm:p-10 shadow-sm",
        "grid gap-x-12 gap-y-2",
        "grid-cols-[1fr_auto] grid-rows-[auto_auto_auto]",
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-32 -right-24 h-72 w-72 rounded-full blur-[80px]",
          passed ? "bg-primary/40" : "bg-destructive/30",
        )}
      />

      <p
        className={cn(
          "z-10 col-start-1 row-start-1 self-start font-mono text-xs font-semibold uppercase tracking-[0.22em]",
          passed ? "text-primary" : "text-destructive",
        )}
      >
        ▍ Result · Final Score
      </p>

      <p className="z-10 col-start-2 row-start-1 self-start text-right font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground leading-relaxed">
        Pass · {threshold}
        <br />
        Scale · {scaleMin}–{scaleMax}
      </p>

      <p
        className={cn(
          "z-10 col-start-1 row-start-2 text-balance text-[clamp(5rem,16vw,11rem)] font-semibold leading-[0.85] tracking-[-0.05em] tabular-nums",
          passed ? "text-primary" : "text-destructive",
        )}
      >
        {scaled}
      </p>

      <p
        className={cn(
          "z-10 col-start-2 row-start-2 self-end mb-3 inline-flex items-center justify-center rounded-md border px-3 py-1.5 font-mono text-xs font-bold tracking-[0.32em] uppercase",
          passed
            ? "border-primary bg-primary text-primary-foreground"
            : "border-destructive bg-destructive text-destructive-foreground",
        )}
      >
        {passed ? "Pass" : "Fail"}
      </p>

      <p className="z-10 col-span-2 row-start-3 border-t pt-4 text-base italic text-muted-foreground sm:text-lg">
        {correct} / {total} correct
      </p>
    </div>
  );
}
