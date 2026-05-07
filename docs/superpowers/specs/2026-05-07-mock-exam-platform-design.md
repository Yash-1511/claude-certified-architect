# Claude Certified Architect — Mock Exam Platform Design

**Date:** 2026-05-07
**Status:** Approved

---

## Overview

A local, static mock exam platform for the Claude Certified Architect – Foundations certification. Candidates load the app by opening `index.html` in a browser — no server, no build tools required. Exam sets are structured JS data files that drop into a `data/` folder. A reusable Claude Code skill enables generating new exam sets in future sessions by reading reference materials and fetching live Claude documentation.

---

## File Structure

```
claude-architect-exam/
├── index.html              # Home: list exam sets, start exam
├── exam.html               # Exam: timer + one-question-at-a-time view
├── results.html            # Score, domain breakdown, review mode
├── css/
│   └── style.css           # All styles
├── js/
│   ├── exam.js             # Timer, navigation, answer tracking, submit logic
│   └── results.js          # Score calculation, domain breakdown, review render
├── data/
│   ├── sets.js             # Registry: lists all available exam sets
│   ├── exam-set-1.js       # 60 questions, Set 1 (generated from PDF + docs)
│   └── exam-set-2.js       # Future sets drop here
├── resources/              # Reference materials for exam set generation
│   ├── exam-guide.pdf      # Official CCAF exam guide PDF
│   ├── sources.md          # Claude docs URLs + API reference links
│   ├── question-template.json  # Canonical question schema
│   └── generate-exam-set.py    # Script: reads sources, outputs exam-set-N.js
└── .claude/
    └── skills/
        └── generate-exam-set/
            └── SKILL.md    # Claude Code skill for generating new exam sets
```

---

## Question Data Format

Every exam set exports a single `EXAM_SET` constant following this schema:

```js
// data/exam-set-1.js
const EXAM_SET = {
  id: "set-1",
  title: "Mock Exam Set 1",
  timeLimit: 90,                    // minutes
  questions: [
    {
      id: 1,
      scenario: "Customer Support Resolution Agent",
      scenarioContext: "You are building a customer support resolution agent using the Claude Agent SDK. The agent handles high-ambiguity requests like returns, billing disputes, and account issues. It has access to your backend systems through custom MCP tools (get_customer, lookup_order, process_refund, escalate_to_human). Your target is 80%+ first-contact resolution while knowing when to escalate.",
      domain: 1,
      domainName: "Agentic Architecture & Orchestration",
      taskStatement: "1.4",
      question: "Production data shows that in 12% of cases your agent skips get_customer entirely and calls lookup_order using only the customer's stated name, occasionally leading to misidentified accounts. What change would most effectively address this?",
      options: {
        A: "Add a programmatic prerequisite that blocks lookup_order and process_refund calls until get_customer has returned a verified customer ID",
        B: "Enhance the system prompt to state that customer verification via get_customer is mandatory before any order operations",
        C: "Add few-shot examples showing the agent always calling get_customer first, even when customers volunteer order details",
        D: "Implement a routing classifier that analyzes each request and enables only the subset of tools appropriate for that request type"
      },
      correct: "A",
      explanation: "When a specific tool sequence is required for critical business logic, programmatic enforcement provides deterministic guarantees that prompt-based approaches cannot. Options B and C rely on probabilistic LLM compliance, insufficient when errors have financial consequences. Option D addresses tool availability rather than tool ordering."
    }
    // ... 59 more questions
  ]
}
```

### Field Reference

| Field | Type | Purpose |
|---|---|---|
| `id` | number | Unique question identifier |
| `scenario` | string | Scenario name (one of 6 from exam guide) |
| `scenarioContext` | string | Full scenario description shown above the question |
| `domain` | number | 1–5, drives domain score breakdown |
| `domainName` | string | Human-readable domain name |
| `taskStatement` | string | e.g. `"1.4"` — links to exam guide task statement |
| `question` | string | The question text |
| `options` | object | Keys A/B/C/D, each a string |
| `correct` | string | Single letter: `"A"`, `"B"`, `"C"`, or `"D"` |
| `explanation` | string | Shown in review mode after exam ends |

### Exam Set Registry

```js
// data/sets.js
const EXAM_SETS = [
  { id: "exam-set-1", title: "Mock Exam Set 1", file: "data/exam-set-1.js" },
  { id: "exam-set-2", title: "Mock Exam Set 2", file: "data/exam-set-2.js" }
]
```

Adding a new set: drop the JS file in `data/`, add one entry to `sets.js`.

---

## Exam Flow

### Screen 1 — Home (`index.html`)
- Heading: "Claude Architect Certification — Mock Exams"
- Card per available exam set (from `sets.js`): title, 60 questions, 90 min
- "Start Exam" button — navigates to `exam.html?set=exam-set-1`

### Screen 2 — Exam (`exam.html`)

**Layout (top → bottom):**
1. Header bar: exam title + countdown timer (MM:SS)
2. Scenario banner: scenario name + full `scenarioContext` text (collapsible)
3. Question metadata: "Q {n} of 60 · Domain {d}: {domainName}"
4. Question text
5. Four radio options (A/B/C/D) — clicking selects and auto-saves answer in memory
6. Action row: [◀ Prev] [Flag for review] [Next ▶]
7. Progress bar + counters: Answered / Flagged / Unanswered

**Behavior:**
- Timer counts down from 90:00 — at 0:00 auto-submits with current answers
- Answers held in a JS object keyed by question id — no per-question submit
- Previously selected answer is pre-highlighted when navigating back
- Flagged questions shown with a distinct indicator in progress bar
- "Submit Exam" button appears on Q60; also accessible via a fixed "Submit" link in header
- On submit → serialize answers to `sessionStorage` → redirect to `results.html?set=exam-set-1`

### Screen 3 — Results (`results.html`)

**Sections:**
1. **Score banner** — scaled score (100–1000), PASS ✅ or FAIL ❌ (threshold: 720), raw correct count
2. **Domain breakdown** — 5 rows, each showing: domain name, correct/total, progress bar, percentage
3. **Review panel** — filter tabs: All / Wrong only / Flagged
   - Each question card shows: Q number, scenario, your answer, correct answer, explanation (collapsed by default, expand on click)

**Score scaling:** `scaled = 100 + (correct / 60) * 900` — same 100–1000 range as real exam.

---

## Exam Set Generation Skill

**Location:** `.claude/skills/generate-exam-set/SKILL.md`

**Invocation:** `/generate-exam-set [set-number]`

**What it does:**
1. Reads `resources/exam-guide.pdf` — domain weights, task statements, scenario descriptions, sample questions
2. Reads `resources/sources.md` — fetches linked Claude API docs, Agent SDK docs, Claude Code docs, MCP docs
3. Reads `resources/question-template.json` — enforces output schema
4. Generates 60 questions distributed across domains by weight:
   - Domain 1 (27%): ~16 questions
   - Domain 2 (18%): ~11 questions
   - Domain 3 (20%): ~12 questions
   - Domain 4 (20%): ~12 questions
   - Domain 5 (15%): ~9 questions
5. Draws 4 scenarios randomly from 6, writes scenario-framed question clusters
6. Outputs `data/exam-set-{N}.js` in the canonical schema
7. Appends the new set entry to `data/sets.js`

**Built using:** `anthropic-skills:skill-creator`

---

## Domain Weight → Question Distribution

| Domain | Weight | Questions |
|---|---|---|
| 1. Agentic Architecture & Orchestration | 27% | 16 |
| 2. Tool Design & MCP Integration | 18% | 11 |
| 3. Claude Code Config & Workflows | 20% | 12 |
| 4. Prompt Engineering & Structured Output | 20% | 12 |
| 5. Context Management & Reliability | 15% | 9 |
| **Total** | **100%** | **60** |

---

## Out of Scope

- User accounts / authentication
- Backend server or database
- Question editing UI (edit the JS files directly)
- Leaderboards or score persistence across browser sessions
- Mobile-optimized layout (desktop browser only)
