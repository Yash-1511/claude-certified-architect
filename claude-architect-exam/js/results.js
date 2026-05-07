/* ============================================================
   results.js — CCAF Mock Exam Platform
   Handles: score calculation, domain breakdown, review panel,
            filter tabs, and expandable explanations.
   ============================================================ */

(function () {
  'use strict';

  var PASS_THRESHOLD = 720;

  var examResult = null;
  var questions  = [];
  var currentFilter = 'all';

  // ─── Domain metadata ────────────────────────────────────────
  var DOMAINS = {
    1: 'Agentic Architecture & Orchestration',
    2: 'Tool Design & MCP Integration',
    3: 'Claude Code Config & Workflows',
    4: 'Prompt Engineering & Structured Output',
    5: 'Context Management & Reliability'
  };

  // ─── Init ───────────────────────────────────────────────────
  function init() {
    var raw = sessionStorage.getItem('examResult');
    if (!raw) {
      window.location.href = 'index.html';
      return;
    }

    try {
      examResult = JSON.parse(raw);
    } catch (e) {
      window.location.href = 'index.html';
      return;
    }

    if (typeof EXAM_SET === 'undefined' || !EXAM_SET.questions) {
      document.getElementById('score-raw').textContent = 'Error: exam data not loaded.';
      return;
    }

    questions = EXAM_SET.questions;

    renderScore();
    renderDomains();
    renderReview();
  }

  // ─── Score Banner ───────────────────────────────────────────
  function renderScore() {
    var correct = 0;
    questions.forEach(function (q) {
      if (examResult.answers[q.id] === q.correct) correct++;
    });

    var scaled = Math.round(100 + (correct / questions.length) * 900);
    var passed = scaled >= PASS_THRESHOLD;

    var banner  = document.getElementById('score-banner');
    var numEl   = document.getElementById('score-number');
    var verdict = document.getElementById('score-verdict');
    var rawEl   = document.getElementById('score-raw');

    banner.classList.add(passed ? 'pass' : 'fail');
    numEl.textContent   = scaled;
    verdict.textContent = passed ? 'PASS ✅' : 'FAIL ❌';
    rawEl.textContent   = correct + ' / ' + questions.length + ' correct';

    // Update filter tab counts
    var wrongCount   = questions.filter(function (q) {
      return examResult.answers[q.id] !== q.correct;
    }).length;
    var flaggedCount = (examResult.flagged || []).length;

    var tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(function (t) {
      var f = t.getAttribute('data-filter');
      if (f === 'all')     t.textContent = 'All (' + questions.length + ')';
      if (f === 'wrong')   t.textContent = 'Wrong Only (' + wrongCount + ')';
      if (f === 'flagged') t.textContent = 'Flagged (' + flaggedCount + ')';
    });
  }

  // ─── Domain Breakdown ───────────────────────────────────────
  function renderDomains() {
    var domainStats = {};

    questions.forEach(function (q) {
      if (!domainStats[q.domain]) {
        domainStats[q.domain] = { total: 0, correct: 0, name: DOMAINS[q.domain] || ('Domain ' + q.domain) };
      }
      domainStats[q.domain].total++;
      if (examResult.answers[q.id] === q.correct) {
        domainStats[q.domain].correct++;
      }
    });

    var container = document.getElementById('domain-breakdown');
    container.innerHTML = '';

    [1, 2, 3, 4, 5].forEach(function (d) {
      var stat = domainStats[d];
      if (!stat) return;
      var pct = Math.round((stat.correct / stat.total) * 100);

      var row = document.createElement('div');
      row.className = 'domain-row';
      row.innerHTML =
        '<div class="domain-name">Domain ' + d + ': ' + escapeHtml(stat.name) + '</div>' +
        '<div class="domain-score">' + stat.correct + '/' + stat.total + '</div>' +
        '<div class="domain-bar-wrap"><div class="domain-bar-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="domain-pct">' + pct + '%</div>';
      container.appendChild(row);
    });
  }

  // ─── Review Panel ───────────────────────────────────────────
  function renderReview() {
    var list    = document.getElementById('review-list');
    list.innerHTML = '';

    var flaggedSet = {};
    (examResult.flagged || []).forEach(function (id) { flaggedSet[id] = true; });

    var filtered = questions.filter(function (q) {
      if (currentFilter === 'wrong') {
        return examResult.answers[q.id] !== q.correct;
      }
      if (currentFilter === 'flagged') {
        return !!flaggedSet[q.id];
      }
      return true; // 'all'
    });

    if (filtered.length === 0) {
      list.innerHTML = '<div class="empty-state">No questions match this filter.</div>';
      return;
    }

    filtered.forEach(function (q, i) {
      var userAnswer  = examResult.answers[q.id];
      var isCorrect   = userAnswer === q.correct;
      var isSkipped   = !userAnswer;
      var isFlagged   = !!flaggedSet[q.id];

      var chipHtml = '';
      if (isSkipped) {
        chipHtml += '<span class="chip chip-skipped">Skipped</span>';
      } else if (isCorrect) {
        chipHtml += '<span class="chip chip-correct">Correct (' + userAnswer + ')</span>';
      } else {
        chipHtml += '<span class="chip chip-wrong">Your: ' + userAnswer + '</span>';
        chipHtml += '<span class="chip chip-correct">Ans: ' + q.correct + '</span>';
      }
      if (isFlagged) chipHtml += '<span class="chip chip-flag">&#9872; Flagged</span>';

      // Build options review rows
      var optionsHtml = '';
      ['A', 'B', 'C', 'D'].forEach(function (letter) {
        var cls = 'is-neutral';
        if (letter === q.correct) cls = 'is-correct';
        if (!isCorrect && letter === userAnswer) cls = 'is-user-wrong';
        optionsHtml +=
          '<div class="option-review-row ' + cls + '">' +
            '<span class="option-review-letter">' + letter + '.</span>' +
            '<span>' + escapeHtml(q.options[letter]) + '</span>' +
          '</div>';
      });

      var card = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML =
        '<div class="review-card-header" onclick="toggleReviewCard(this)">' +
          '<div style="flex:1">' +
            '<div class="review-q-meta">Q' + q.id + ' &middot; Domain ' + q.domain + ' &middot; ' + escapeHtml(q.scenario) + '</div>' +
            '<div class="review-q-text">' + escapeHtml(q.question) + '</div>' +
          '</div>' +
          '<div class="review-answer-chips">' + chipHtml + '</div>' +
          '<span class="expand-icon">&#9660;</span>' +
        '</div>' +
        '<div class="review-card-body">' +
          '<div class="options-review">' + optionsHtml + '</div>' +
          '<div class="explanation-text"><strong>Explanation:</strong> ' + escapeHtml(q.explanation) + '</div>' +
        '</div>';

      list.appendChild(card);
    });
  }

  // ─── Filter Tabs ────────────────────────────────────────────
  function setFilter(filter) {
    currentFilter = filter;

    document.querySelectorAll('.filter-tab').forEach(function (tab) {
      tab.classList.toggle('active', tab.getAttribute('data-filter') === filter);
    });

    renderReview();
  }

  // ─── Expand/Collapse Review Card ────────────────────────────
  function toggleReviewCard(headerEl) {
    var card = headerEl.parentElement;
    card.classList.toggle('expanded');
  }

  // ─── Utility ────────────────────────────────────────────────
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ─── Expose globals for inline onclick handlers ─────────────
  window.setFilter        = setFilter;
  window.toggleReviewCard = toggleReviewCard;

  // ─── Boot ───────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
