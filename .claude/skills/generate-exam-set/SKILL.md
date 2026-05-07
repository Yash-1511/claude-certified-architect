---
name: generate-exam-set
description: Generate a new 60-question CCAF mock exam set from the exam guide PDF and Claude documentation. Produces a canonical data/exam-set-N.js file and updates data/sets.js.
argument-hint: "[set-number]"
context: fork
allowed-tools:
  - Read
  - Write
  - Bash
  - WebFetch
---

# generate-exam-set

Generate a complete 60-question CCAF mock exam set by reading the exam guide PDF and live Claude documentation, then writing a canonical `data/exam-set-N.js` file.

## Invocation

```
/generate-exam-set 2
/generate-exam-set 3
```

The argument is the set number. If omitted, default to the next sequential number after the highest existing set in `data/sets.js`.

## Step-by-Step Instructions

### Step 1 — Determine set number

Read `data/sets.js` to find the highest existing set number. Default to that number + 1 unless the user provided an explicit argument via `$ARGUMENTS`.

```bash
cat claude-architect-exam/data/sets.js
```

### Step 2 — Read the exam guide PDF

Use the Read tool to read `claude-architect-exam/resources/exam-guide.pdf`. Extract:
- Domain definitions and weights (D1=27%, D2=18%, D3=20%, D4=20%, D5=15%)
- Task statements within each domain (e.g. 1.1, 1.2 ... 1.6)
- Scenario descriptions from the guide
- Any sample questions or question formats provided

### Step 3 — Fetch Claude documentation

Read `claude-architect-exam/resources/sources.md` to get the list of documentation URLs. Use WebFetch to retrieve each URL. Focus on:
- Claude Agent SDK patterns (orchestrator/subagent, parallel dispatch, human-in-loop)
- MCP tool design (schemas, error signaling, idempotency, transport)
- Claude Code configuration (CLAUDE.md, skills, hooks, .mcp.json, settings)
- Prompt engineering techniques (few-shot, prefill, tool_choice, temperature, extended thinking)
- Context management (prompt caching, summarization, batches, streaming)

### Step 4 — Read the question schema

Read `claude-architect-exam/resources/question-template.json` to understand the required field names and types. Every question must include all required fields and match the schema exactly.

### Step 5 — Select 4 scenarios

Choose 4 distinct scenarios for this exam set. Each scenario frames 15 questions. Scenarios should be different from those used in existing sets:
- Existing Set 1 scenarios: Customer Support Resolution Agent, Code Review & Security Analysis Pipeline, E-commerce Product Operations Platform, Healthcare Documentation Assistant

Good new scenario ideas (pick 4):
- Legal Document Review Agent
- Financial Fraud Detection Pipeline
- HR Onboarding Automation Platform
- Autonomous Research Assistant
- Supply Chain Optimization Agent
- Software Architecture Design Assistant
- Content Moderation Pipeline
- Clinical Trial Data Processing Agent

Write a rich `scenarioContext` (3–5 sentences) for each scenario explaining: what is being built, the tools available, the technical constraints, and the business goals.

### Step 6 — Generate 60 questions

Generate exactly **60 questions** distributed across domains:
- Domain 1 (Agentic Architecture & Orchestration): **16 questions** — task statements 1.1–1.6
- Domain 2 (Tool Design & MCP Integration): **11 questions** — task statements 2.1–2.5
- Domain 3 (Claude Code Config & Workflows): **12 questions** — task statements 3.1–3.4
- Domain 4 (Prompt Engineering & Structured Output): **12 questions** — task statements 4.1–4.5
- Domain 5 (Context Management & Reliability): **9 questions** — task statements 5.1–5.3

**Question quality requirements:**
- Each question must describe a concrete technical problem observable in production (e.g. "In 15% of cases...", "Users report...", "After 40 turns...")
- All four options must be plausible and substantive — no obviously wrong or joke answers
- The correct answer must be clearly defensible based on Claude documentation
- Wrong answers must represent genuine misconceptions or incomplete solutions
- Explanations must explain why the correct answer works AND why each wrong answer fails
- Questions must be harder than basic recall — test application and judgment
- Distribute task statements across all statements within each domain
- Vary question types: configuration decisions, debugging, architecture choices, cost optimization, security

**For each question include:**
```
id: (sequential 1–60)
scenario: (one of the 4 scenario names)
scenarioContext: (full scenario description — same text for all questions in the same scenario)
domain: (1–5)
domainName: (exact domain name string)
taskStatement: (e.g. "1.4")
question: (the full question text)
options: { A: "...", B: "...", C: "...", D: "..." }
correct: ("A", "B", "C", or "D")
explanation: (detailed explanation, 50+ words)
```

**Question distribution across scenarios:**
- Scenario 1 (Q1–Q15): approximately D1=4, D2=3, D3=3, D4=3, D5=2
- Scenario 2 (Q16–Q30): approximately D1=4, D2=3, D3=3, D4=3, D5=2
- Scenario 3 (Q31–Q45): approximately D1=4, D2=3, D3=3, D4=3, D5=2
- Scenario 4 (Q46–Q60): approximately D1=4, D2=2, D3=3, D4=3, D5=3

Final total must be exactly: D1=16, D2=11, D3=12, D4=12, D5=9.

### Step 7 — Write exam-set-N.js

Write the output to `claude-architect-exam/data/exam-set-N.js` (where N is the set number) using exactly this format:

```js
// data/exam-set-N.js — CCAF Mock Exam Set N
// Generated by /generate-exam-set skill

const EXAM_SET = {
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
        D: "..."
      },
      correct: "A",
      explanation: "..."
    },
    // ... all 60 questions
  ]
};
```

Critical format requirements:
- Use `const EXAM_SET = {...}` (no import/export — browser script tag loading)
- String values must use double quotes
- The `options` object must have exactly keys A, B, C, D
- No trailing commas after the last question object
- The file must be valid JavaScript that can be loaded via `<script src="data/exam-set-N.js"></script>`

### Step 8 — Update data/sets.js

Read the current `data/sets.js` and append the new set entry:

```js
const EXAM_SETS = [
  { id: "exam-set-1", title: "Mock Exam Set 1", file: "data/exam-set-1.js", questions: 60, timeLimit: 90 },
  { id: "exam-set-N", title: "Mock Exam Set N", file: "data/exam-set-N.js", questions: 60, timeLimit: 90 }
];
```

### Step 9 — Add script tag to HTML files

Add the new script tag to both `exam.html` and `results.html`, immediately after the existing exam set script tags:

```html
<script src="data/exam-set-N.js"></script>
```

### Step 10 — Verify

Run a quick sanity check:

```bash
# Count questions
grep -c '"id":' claude-architect-exam/data/exam-set-N.js

# Count by domain
grep '"domain": 1' claude-architect-exam/data/exam-set-N.js | wc -l
grep '"domain": 2' claude-architect-exam/data/exam-set-N.js | wc -l
grep '"domain": 3' claude-architect-exam/data/exam-set-N.js | wc -l
grep '"domain": 4' claude-architect-exam/data/exam-set-N.js | wc -l
grep '"domain": 5' claude-architect-exam/data/exam-set-N.js | wc -l

# Verify JS syntax (if node available)
node -e "$(cat claude-architect-exam/data/exam-set-N.js); console.log('OK: ' + EXAM_SET.questions.length + ' questions')"
```

Expected output:
- Total: 60
- D1: 16, D2: 11, D3: 12, D4: 12, D5: 9
- Node: OK: 60 questions

Report completion with: set number, question count, domain distribution, and path to the new file.
