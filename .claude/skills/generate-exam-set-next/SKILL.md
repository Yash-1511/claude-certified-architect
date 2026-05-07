---
name: generate-exam-set-next
description: Generate a new 60-question CCAF mock exam set for the Next.js app. Produces a typed src/data/exam-set-N.ts module and registers it in src/data/sets.ts. Use this for the claude-architect-next project — for the legacy HTML app, use generate-exam-set.
argument-hint: "[set-number]"
context: fork
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
  - Glob
  - Grep
  - WebFetch
---

# generate-exam-set-next

Generate a complete 60-question CCAF mock exam set targeted at the **Next.js
app** (`claude-architect-next/`). Writes a typed `.ts` module and updates the
TypeScript set registry.

> **Companion skill, different target.** The legacy `generate-exam-set` skill
> writes plain JS for the static HTML app and patches `<script>` tags. This
> skill writes TypeScript for the Next.js app and registers the set in code,
> not in HTML. Pick whichever matches the app you're updating.

## Invocation

```
/generate-exam-set-next 2
/generate-exam-set-next 3
```

The argument is the set number. If omitted, default to the next sequential
number after the highest existing set in `claude-architect-next/src/data/sets.ts`.

## How question data is stored

The Next.js app keeps exam content in **source files**, not in the database.
This is intentional — questions ship with the build, the database only stores
user attempts. Schema:

- `claude-architect-next/src/data/exam-set-N.ts` — one TS module per set,
  exporting a `EXAM_SET: ExamSet` constant.
- `claude-architect-next/src/data/sets.ts` — a registry that imports every
  exam-set module and exposes:
  - `EXAM_SETS: ExamSetIndexEntry[]` (used by the home + dashboard listings)
  - `getExamSet(id: string): ExamSet | undefined` (used by the exam runner
    and results page to load the full questions array on demand)
- `claude-architect-next/src/lib/types.ts` — the `Question`, `ExamSet`,
  `ExamSetIndexEntry`, `OptionLetter`, and `DOMAINS` types/constants you must
  match exactly.

The `attempt` table in Postgres only holds: which `setId` was attempted, the
shuffled `questionOrder` (array of question IDs), the user's `answers`, their
`flagged` IDs, and the computed `scaledScore` / `correctCount` / `passed`.
**No question text ever lives in the DB.** Therefore generating a new exam
set is purely an in-source change — no migration, no DB write.

## Step-by-Step Instructions

### Step 1 — Determine set number

Read `claude-architect-next/src/data/sets.ts` to find the highest existing
set number. Default to that number + 1 unless the user provided an explicit
argument via `$ARGUMENTS`.

```bash
cat claude-architect-next/src/data/sets.ts
```

The current `sets.ts` derives the index from the `ALL_SETS` array — count
the imports.

### Step 2 — Read the exam guide PDF

Use the Read tool to read `claude-architect-exam/resources/exam-guide.pdf`
(the PDF lives in the legacy app's resources dir, but applies to both
projects). Extract:

- Domain definitions and weights (D1=27%, D2=18%, D3=20%, D4=20%, D5=15%)
- Task statements within each domain (e.g. 1.1, 1.2 ... 1.6)
- Scenario descriptions from the guide
- Any sample questions or question formats provided

### Step 3 — Fetch Claude documentation

Read `claude-architect-exam/resources/sources.md` for the curated URL list,
then WebFetch each. Focus on:

- Claude Agent SDK patterns (orchestrator/subagent, parallel dispatch,
  human-in-loop)
- MCP tool design (schemas, error signaling, idempotency, transport)
- Claude Code configuration (CLAUDE.md, skills, hooks, .mcp.json, settings)
- Prompt engineering techniques (few-shot, prefill, tool_choice, temperature,
  extended thinking)
- Context management (prompt caching, summarization, batches, streaming)

### Step 4 — Read the question schema

Read `claude-architect-exam/resources/question-template.json` for the field
shape. Then **also** read
`claude-architect-next/src/lib/types.ts` for the canonical TypeScript types.
The TS types are the source of truth for this app — your output must satisfy
the `ExamSet` interface exactly:

```ts
interface Question {
  id: number;
  scenario: string;
  scenarioContext: string;
  domain: number;
  domainName: string;
  taskStatement: string;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  correct: "A" | "B" | "C" | "D";
  explanation: string;
}

interface ExamSet {
  id: string;
  title: string;
  timeLimit: number; // minutes
  questions: Question[];
}
```

### Step 5 — Select 4 fresh scenarios

Choose 4 distinct scenarios for this set. Each frames 15 questions. They
must differ from those used in **all existing sets** in the Next.js app
(check every imported `exam-set-*.ts`, not just the highest-numbered one).

Existing scenarios (Set 1):
- Customer Support Resolution Agent
- Code Review & Security Analysis Pipeline
- E-commerce Product Operations Platform
- Healthcare Documentation Assistant

Good fresh ideas (pick 4 that aren't already taken):
- Legal Document Review Agent
- Financial Fraud Detection Pipeline
- HR Onboarding Automation Platform
- Autonomous Research Assistant
- Supply Chain Optimization Agent
- Software Architecture Design Assistant
- Content Moderation Pipeline
- Clinical Trial Data Processing Agent

Write a rich `scenarioContext` (3–5 sentences) for each: what's being built,
the tools available, technical constraints, and business goals.

### Step 6 — Generate 60 questions

Distribute exactly:

- **Domain 1** — Agentic Architecture & Orchestration: **16 questions** (1.1–1.6)
- **Domain 2** — Tool Design & MCP Integration: **11 questions** (2.1–2.5)
- **Domain 3** — Claude Code Config & Workflows: **12 questions** (3.1–3.4)
- **Domain 4** — Prompt Engineering & Structured Output: **12 questions** (4.1–4.5)
- **Domain 5** — Context Management & Reliability: **9 questions** (5.1–5.3)

**Question quality requirements** (same as legacy skill):

- Concrete production scenario observable in the wild ("In 15% of cases…",
  "Users report…", "After 40 turns…")
- All four options plausible and substantive — no joke distractors
- Correct answer clearly defensible against Claude documentation
- Wrong answers represent real misconceptions or incomplete solutions
- Explanations cover both why correct works AND why each wrong fails (50+ words)
- Test application + judgment, not recall
- Spread task statements within each domain
- Mix question types: configuration decisions, debugging, architecture
  choices, cost optimisation, security

**Distribution across scenarios** (target):

- Scenario 1 (Q1–Q15): D1=4, D2=3, D3=3, D4=3, D5=2
- Scenario 2 (Q16–Q30): D1=4, D2=3, D3=3, D4=3, D5=2
- Scenario 3 (Q31–Q45): D1=4, D2=3, D3=3, D4=3, D5=2
- Scenario 4 (Q46–Q60): D1=4, D2=2, D3=3, D4=3, D5=3

Final totals must hit exactly: D1=16, D2=11, D3=12, D4=12, D5=9.

Use `domainName` strings exactly as defined in `DOMAINS` in
`src/lib/types.ts`:
- 1: "Agentic Architecture & Orchestration"
- 2: "Tool Design & MCP Integration"
- 3: "Claude Code Config & Workflows"
- 4: "Prompt Engineering & Structured Output"
- 5: "Context Management & Reliability"

### Step 7 — Write `src/data/exam-set-N.ts`

Path: `claude-architect-next/src/data/exam-set-N.ts`. Format:

```ts
import type { ExamSet } from "@/lib/types";

export const EXAM_SET: ExamSet = {
  id: "set-N",
  title: "Mock Exam Set N",
  timeLimit: 90,
  questions: [
    {
      id: 1,
      scenario: "...",
      scenarioContext: "...",
      domain: 1,
      domainName: "Agentic Architecture & Orchestration",
      taskStatement: "1.4",
      question: "...",
      options: {
        A: "...",
        B: "...",
        C: "...",
        D: "...",
      },
      correct: "A",
      explanation: "...",
    },
    // ... all 60 questions
  ],
};
```

Critical format requirements (different from the legacy skill — read carefully):

- `import type { ExamSet } from "@/lib/types";` at the top — TypeScript, not JS
- `export const EXAM_SET: ExamSet = {…};` — named export with explicit type annotation (no module-side `const` without export)
- `id: "set-N"` (e.g. `"set-2"`) — must match what you'll register in `sets.ts`
- Trailing commas inside object/array literals are **fine** in TypeScript
- Use double quotes for strings
- The `options` object must have exactly keys `A`, `B`, `C`, `D`
- Each `correct` must be a literal `"A" | "B" | "C" | "D"` — no other strings

### Step 8 — Register the set in `src/data/sets.ts`

Read the current file and add the new import + push it into `ALL_SETS`.
Current shape:

```ts
import type { ExamSet, ExamSetIndexEntry } from "@/lib/types";
import { EXAM_SET as EXAM_SET_1 } from "@/data/exam-set-1";

const ALL_SETS: ExamSet[] = [EXAM_SET_1];

export const EXAM_SETS: ExamSetIndexEntry[] = ALL_SETS.map((s) => ({
  id: s.id,
  title: s.title,
  questions: s.questions.length,
  timeLimit: s.timeLimit,
}));

export function getExamSet(id: string): ExamSet | undefined {
  return ALL_SETS.find((s) => s.id === id);
}
```

After adding set 2 it should read:

```ts
import type { ExamSet, ExamSetIndexEntry } from "@/lib/types";
import { EXAM_SET as EXAM_SET_1 } from "@/data/exam-set-1";
import { EXAM_SET as EXAM_SET_2 } from "@/data/exam-set-2";

const ALL_SETS: ExamSet[] = [EXAM_SET_1, EXAM_SET_2];
// rest unchanged
```

Use the **Edit** tool, not Write — preserve the rest of the file.

> **Do NOT touch any HTML files.** Next.js routes are file-based; the
> dashboard, exam runner, and admin pages all key off `setId` via
> `getExamSet()`, so the new set is automatically reachable at
> `/exam/set-N` (which redirects to a fresh attempt) once it's in
> `ALL_SETS`. No `<script>` tags exist to update.

### Step 9 — Verify

Run sanity checks against the new file:

```bash
cd claude-architect-next

# Count questions
grep -c "id:" src/data/exam-set-N.ts

# Domain distribution
for d in 1 2 3 4 5; do
  printf "D%s: " "$d"
  grep -c "domain: $d," src/data/exam-set-N.ts
done

# Type-check the project (catches any schema mismatch immediately)
node_modules/.bin/tsc --noEmit
```

Expected:
- Question count: 60
- D1: 16, D2: 11, D3: 12, D4: 12, D5: 9
- TypeScript: zero errors

### Step 10 — Report

Report back with:
1. Set number written
2. File path: `claude-architect-next/src/data/exam-set-N.ts`
3. Total question count and domain distribution
4. The four scenarios chosen
5. Confirmation that `tsc --noEmit` passed
6. URL to start the new set: `http://localhost:3000/exam/set-N` (after
   signing in)

## Common pitfalls

- **Forgetting the type import** — `import type { ExamSet } from "@/lib/types"`
  is required, otherwise the explicit `: ExamSet` annotation fails to compile.
- **Using `as const`** — don't. The plain `: ExamSet` annotation is enough,
  and `as const` will fight with the `Question.correct` literal type.
- **Mismatched `id`** — `EXAM_SET.id` in the TS file and the import name in
  `sets.ts` are independent. The runtime `id` is what `getExamSet(id)` matches
  against, so it must be unique across all sets.
- **Editing `src/data/sets.ts` with Write** — that file does real work
  (registry + helper). Use `Edit` to add the new import + array entry,
  don't rewrite it.
- **Touching the HTML app** — wrong skill. Use `generate-exam-set` for that.
