import {
  DOMAINS,
  PASS_THRESHOLD,
  SCALE_MAX,
  SCALE_MIN,
  type ExamResult,
  type ExamSet,
  type Question,
} from "@/lib/types";

export interface DomainStat {
  domain: number;
  name: string;
  total: number;
  correct: number;
  pct: number;
}

export interface ScoreSummary {
  correct: number;
  total: number;
  scaled: number;
  passed: boolean;
  threshold: number;
  scaleMin: number;
  scaleMax: number;
  domainStats: DomainStat[];
}

export function scoreExam(set: ExamSet, result: ExamResult): ScoreSummary {
  const correct = set.questions.reduce(
    (acc, q) => acc + (result.answers[q.id] === q.correct ? 1 : 0),
    0,
  );
  const total = set.questions.length;
  const scaled = Math.round(
    SCALE_MIN + (correct / total) * (SCALE_MAX - SCALE_MIN),
  );

  const domainMap = new Map<number, DomainStat>();
  for (const q of set.questions) {
    const stat =
      domainMap.get(q.domain) ?? {
        domain: q.domain,
        name: DOMAINS[q.domain] ?? `Domain ${q.domain}`,
        total: 0,
        correct: 0,
        pct: 0,
      };
    stat.total += 1;
    if (result.answers[q.id] === q.correct) stat.correct += 1;
    domainMap.set(q.domain, stat);
  }
  const domainStats = Array.from(domainMap.values())
    .sort((a, b) => a.domain - b.domain)
    .map((s) => ({ ...s, pct: Math.round((s.correct / s.total) * 100) }));

  return {
    correct,
    total,
    scaled,
    passed: scaled >= PASS_THRESHOLD,
    threshold: PASS_THRESHOLD,
    scaleMin: SCALE_MIN,
    scaleMax: SCALE_MAX,
    domainStats,
  };
}

export function isCorrect(q: Question, result: ExamResult): boolean {
  return result.answers[q.id] === q.correct;
}
