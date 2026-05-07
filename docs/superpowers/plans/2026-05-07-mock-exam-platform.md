# Mock Exam Platform — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a local static HTML/CSS/JS mock exam platform for CCAF certification with 60-question sets, 90-minute timer, scenario context, domain breakdown, and review mode.

**Architecture:** Three-page static app with shared CSS and page-specific JS. Data via script tags. State via sessionStorage. No server required.

**Tech Stack:** Vanilla HTML5, CSS3, JavaScript ES6+. Zero dependencies.

---

## Tasks

- [ ] **Task 1: Scaffold** — Create directory structure: `claude-architect-exam/` with subdirs `css/`, `js/`, `data/`, `resources/`. Also create `.claude/skills/generate-exam-set/`.

- [ ] **Task 2: CSS** — Write `css/style.css` with CSS variables, header bar, timer styles, question card, scenario banner, radio option cards, progress bar, results score banner, domain bars, review cards, filter tabs.

- [ ] **Task 3: Data Layer** — Write `data/sets.js` (EXAM_SETS registry) and `data/exam-set-1.js` (all 60 questions across 4 scenarios, correct domain distribution D1=16, D2=11, D3=12, D4=12, D5=9).

- [ ] **Task 4: index.html** — Home screen loading EXAM_SETS, rendering exam set cards with Start Exam button navigating to `exam.html?set=exam-set-1`.

- [ ] **Task 5: exam.html + exam.js** — Exam page with header/timer, scenario banner (collapsible), question meta, question text, radio option cards, Prev/Flag/Next actions, progress bar with counters, auto-submit at 0:00, sessionStorage handoff to results.html.

- [ ] **Task 6: results.html + results.js** — Results page with score banner (scaled score 100-1000, PASS ≥720/FAIL), domain breakdown with progress bars (5 domains), review panel with All/Wrong/Flagged filter tabs and expandable explanations.

- [ ] **Task 7: Resources** — Write `resources/sources.md` (Claude docs URLs), `resources/question-template.json` (JSON Schema), `resources/generate-exam-set.py` (PDF+docs ingestion script).

- [ ] **Task 8: Skill** — Write `.claude/skills/generate-exam-set/SKILL.md` with frontmatter (context: fork, allowed-tools: Read/Write/Bash/WebFetch) and instructions for 60-question generation by domain weight.
