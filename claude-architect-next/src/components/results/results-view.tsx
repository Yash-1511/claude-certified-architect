import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { ScoreBanner } from "./score-banner";
import { DomainBreakdown } from "./domain-breakdown";
import { ReviewList } from "./review-list";
import { scoreExam } from "@/lib/scoring";
import type { ExamResult, ExamSet } from "@/lib/types";

interface ResultsViewProps {
  set: ExamSet;
  result: ExamResult;
}

export function ResultsView({ set, result }: ResultsViewProps) {
  const summary = scoreExam(set, result);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader label="Examination Results" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Dashboard
        </Link>

        <div className="space-y-12">
          <ScoreBanner summary={summary} />

          <section>
            <header className="mb-6">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
                ▍ 02 // Domain Breakdown
              </p>
              <h2 className="mt-1 text-3xl font-semibold tracking-tight">
                Performance by Domain
              </h2>
            </header>
            <DomainBreakdown stats={summary.domainStats} />
          </section>

          <section>
            <header className="mb-6">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
                ▍ 03 // Question Review
              </p>
              <h2 className="mt-1 text-3xl font-semibold tracking-tight">
                Item-Level Review
              </h2>
            </header>
            <ReviewList set={set} result={result} />
          </section>
        </div>
      </main>
    </div>
  );
}
