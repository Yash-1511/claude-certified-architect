#!/usr/bin/env python3
"""
generate-exam-set.py
====================
Generates a new CCAF mock exam set by reading the exam guide PDF,
fetching Claude documentation URLs, and outputting a canonical
data/exam-set-N.js file + updating data/sets.js.

Usage:
    python resources/generate-exam-set.py --set 2
    python resources/generate-exam-set.py --set 3 --no-fetch

Requirements:
    pip install pypdf requests
"""

import argparse
import json
import os
import sys
import textwrap
import time
from pathlib import Path


# ─── Constants ────────────────────────────────────────────────

DOMAIN_WEIGHTS = {
    1: {"name": "Agentic Architecture & Orchestration",    "weight": 0.27, "count": 16},
    2: {"name": "Tool Design & MCP Integration",           "weight": 0.18, "count": 11},
    3: {"name": "Claude Code Config & Workflows",          "weight": 0.20, "count": 12},
    4: {"name": "Prompt Engineering & Structured Output",  "weight": 0.20, "count": 12},
    5: {"name": "Context Management & Reliability",        "weight": 0.15, "count":  9},
}

SCRIPT_DIR   = Path(__file__).parent.resolve()
PROJECT_DIR  = SCRIPT_DIR.parent
DATA_DIR     = PROJECT_DIR / "data"
SOURCES_FILE = SCRIPT_DIR / "sources.md"
TEMPLATE_FILE = SCRIPT_DIR / "question-template.json"
PDF_FILE      = SCRIPT_DIR / "exam-guide.pdf"


# ─── Argument Parsing ─────────────────────────────────────────

def parse_args():
    parser = argparse.ArgumentParser(
        description="Generate a new CCAF mock exam set from the exam guide PDF and Claude docs."
    )
    parser.add_argument(
        "--set", "-s",
        type=int,
        required=True,
        help="Exam set number to generate (e.g. --set 2 produces exam-set-2.js)"
    )
    parser.add_argument(
        "--no-fetch",
        action="store_true",
        default=False,
        help="Skip fetching URLs from sources.md (use when offline)"
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        default=False,
        help="Print output to stdout instead of writing files"
    )
    return parser.parse_args()


# ─── PDF Reading ──────────────────────────────────────────────

def read_pdf(path: Path) -> str:
    """Read text from PDF using pypdf."""
    try:
        from pypdf import PdfReader
    except ImportError:
        print("ERROR: pypdf not installed. Run: pip install pypdf", file=sys.stderr)
        sys.exit(1)

    if not path.exists():
        print(f"WARNING: PDF not found at {path}. Proceeding without PDF content.", file=sys.stderr)
        return ""

    print(f"Reading PDF: {path}")
    reader = PdfReader(str(path))
    pages  = []
    for i, page in enumerate(reader.pages):
        try:
            text = page.extract_text()
            if text:
                pages.append(f"--- Page {i+1} ---\n{text}")
        except Exception as e:
            print(f"  WARNING: Could not read page {i+1}: {e}", file=sys.stderr)

    combined = "\n\n".join(pages)
    print(f"  Extracted {len(combined):,} chars from {len(reader.pages)} pages.")
    return combined


# ─── URL Fetching ─────────────────────────────────────────────

def parse_sources(path: Path) -> list[str]:
    """Extract all https:// URLs from sources.md."""
    if not path.exists():
        print(f"WARNING: sources.md not found at {path}", file=sys.stderr)
        return []

    urls = []
    with open(path) as f:
        for line in f:
            line = line.strip()
            if line.startswith("- https://"):
                url = line[2:].strip()
                urls.append(url)
    return urls


def fetch_urls(urls: list[str], delay: float = 0.5) -> dict[str, str]:
    """Fetch URL content, return dict of url -> text."""
    try:
        import requests
    except ImportError:
        print("ERROR: requests not installed. Run: pip install requests", file=sys.stderr)
        sys.exit(1)

    results = {}
    for url in urls:
        try:
            print(f"  Fetching: {url}")
            resp = requests.get(url, timeout=15, headers={"User-Agent": "CCAF-ExamGen/1.0"})
            resp.raise_for_status()
            results[url] = resp.text[:20000]  # cap per page
            time.sleep(delay)
        except Exception as e:
            print(f"  WARNING: Could not fetch {url}: {e}", file=sys.stderr)
            results[url] = ""
    return results


# ─── Question Schema ──────────────────────────────────────────

def load_template(path: Path) -> dict:
    if not path.exists():
        print(f"WARNING: question-template.json not found at {path}", file=sys.stderr)
        return {}
    with open(path) as f:
        return json.load(f)


# ─── JS Output Generation ─────────────────────────────────────

def build_js_output(set_number: int, questions: list[dict]) -> str:
    """Build the exam-set-N.js content."""
    q_json = json.dumps(questions, indent=4, ensure_ascii=False)
    # Indent the question array nicely
    q_json_indented = textwrap.indent(q_json, "    ")

    js = f"""// data/exam-set-{set_number}.js — CCAF Mock Exam Set {set_number}
// Generated by resources/generate-exam-set.py
// Domain distribution: D1=16, D2=11, D3=12, D4=12, D5=9

const EXAM_SET = {{
  id: "set-{set_number}",
  title: "Mock Exam Set {set_number}",
  timeLimit: 90,
  questions: {q_json_indented}
}};
"""
    return js


def build_sets_js(existing_sets: list[dict]) -> str:
    """Rebuild data/sets.js with updated set list."""
    entries = []
    for s in existing_sets:
        entries.append(
            f'  {{ id: "{s["id"]}", title: "{s["title"]}", '
            f'file: "{s["file"]}", questions: {s["questions"]}, timeLimit: {s["timeLimit"]} }}'
        )
    body = ",\n".join(entries)
    return f"""// data/sets.js — Exam set registry
// Add new sets here after generating them with /generate-exam-set

const EXAM_SETS = [
{body}
];
"""


# ─── Placeholder question builder ────────────────────────────
# The actual question generation happens via the /generate-exam-set
# Claude Code skill which uses the full Claude model. This script
# provides the scaffolding and reference material loading; the skill
# calls this script's --dry-run mode and passes the content to Claude.

def build_placeholder_questions(set_number: int) -> list[dict]:
    """
    Generate placeholder question stubs.
    In production use, replace this with Claude API calls or
    copy questions written by the /generate-exam-set skill.
    """
    questions = []
    qid = 1
    for domain_num, domain_info in DOMAIN_WEIGHTS.items():
        for _ in range(domain_info["count"]):
            questions.append({
                "id": qid,
                "scenario": f"Scenario {((qid - 1) // 15) + 1}",
                "scenarioContext": f"[Scenario context for Set {set_number}, Question {qid}]",
                "domain": domain_num,
                "domainName": domain_info["name"],
                "taskStatement": f"{domain_num}.1",
                "question": f"[Question {qid} text — to be filled by /generate-exam-set skill]",
                "options": {
                    "A": "[Option A]",
                    "B": "[Option B]",
                    "C": "[Option C]",
                    "D": "[Option D]"
                },
                "correct": "A",
                "explanation": "[Explanation — to be filled by /generate-exam-set skill]"
            })
            qid += 1
    return questions


# ─── sets.js update ───────────────────────────────────────────

def load_existing_sets() -> list[dict]:
    """Read existing sets from data/sets.js by simple text parsing."""
    sets_path = DATA_DIR / "sets.js"
    if not sets_path.exists():
        return []

    # Simple extraction: look for { id: "...", ...} patterns
    import re
    content = sets_path.read_text()
    found = re.findall(
        r'\{[^}]*id:\s*"([^"]+)"[^}]*title:\s*"([^"]+)"[^}]*\}',
        content
    )
    result = []
    for set_id, title in found:
        num_match = re.search(r'(\d+)$', set_id)
        n = int(num_match.group(1)) if num_match else 1
        result.append({
            "id": set_id,
            "title": title,
            "file": f"data/exam-set-{n}.js",
            "questions": 60,
            "timeLimit": 90
        })
    return result


def main():
    args = parse_args()
    set_number = args.set
    output_file = DATA_DIR / f"exam-set-{set_number}.js"

    print(f"\nCCAF Exam Set Generator — Set {set_number}")
    print("=" * 50)

    # 1. Read PDF
    pdf_text = read_pdf(PDF_FILE)

    # 2. Fetch documentation URLs
    doc_content = {}
    if not args.no_fetch:
        print("\nFetching documentation sources...")
        urls = parse_sources(SOURCES_FILE)
        print(f"  Found {len(urls)} URLs in sources.md")
        if urls:
            doc_content = fetch_urls(urls)
    else:
        print("\nSkipping URL fetch (--no-fetch)")

    # 3. Load question schema
    template = load_template(TEMPLATE_FILE)
    print(f"\nLoaded question schema: {len(json.dumps(template))} chars")

    # 4. Summary of available content
    total_doc_chars = sum(len(v) for v in doc_content.values())
    print(f"\nContent available for question generation:")
    print(f"  PDF:  {len(pdf_text):,} chars")
    print(f"  Docs: {total_doc_chars:,} chars across {len(doc_content)} pages")
    print(f"\nNOTE: This script generates placeholder stubs.")
    print(f"      Run /generate-exam-set {set_number} in Claude Code for full generation.")

    # 5. Build placeholder questions
    questions = build_placeholder_questions(set_number)
    assert len(questions) == 60, f"Expected 60 questions, got {len(questions)}"

    # 6. Build JS output
    js_content = build_js_output(set_number, questions)

    if args.dry_run:
        print("\n--- DRY RUN OUTPUT ---")
        print(js_content[:2000] + "\n... (truncated)")
        return

    # 7. Write exam set file
    DATA_DIR.mkdir(exist_ok=True)
    output_file.write_text(js_content, encoding="utf-8")
    print(f"\nWrote: {output_file}")

    # 8. Update sets.js
    existing = load_existing_sets()
    new_entry = {
        "id": f"exam-set-{set_number}",
        "title": f"Mock Exam Set {set_number}",
        "file": f"data/exam-set-{set_number}.js",
        "questions": 60,
        "timeLimit": 90
    }

    # Avoid duplicates
    existing = [s for s in existing if s["id"] != new_entry["id"]]
    existing.append(new_entry)
    existing.sort(key=lambda s: s["id"])

    sets_js = build_sets_js(existing)
    sets_path = DATA_DIR / "sets.js"
    sets_path.write_text(sets_js, encoding="utf-8")
    print(f"Updated: {sets_path}")

    print(f"\nDone! Add {output_file.name} script tag to exam.html and results.html.")
    print(f"Then fill in questions using: /generate-exam-set {set_number}")


if __name__ == "__main__":
    main()
