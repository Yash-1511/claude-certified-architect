/* ============================================================
   exam.js — CCAF Mock Exam Platform
   Handles: question rendering, timer, navigation, flagging,
            answer tracking, progress bar, and submission.
   ============================================================ */

(function () {
  'use strict';

  // ─── State ──────────────────────────────────────────────────
  var questions   = [];
  var answers     = {};     // { questionId: 'A'|'B'|'C'|'D' }
  var flagged     = {};     // { questionId: true }
  var currentIdx  = 0;
  var timerSecs   = 90 * 60;
  var timerHandle = null;
  var examSetId   = null;
  var startTime   = Date.now();

  // ─── Initialise ─────────────────────────────────────────────
  function init() {
    var params  = new URLSearchParams(window.location.search);
    var setId   = params.get('set') || (EXAM_SETS && EXAM_SETS[0] && EXAM_SETS[0].id);
    examSetId   = setId;

    // Validate that EXAM_SET is loaded
    if (typeof EXAM_SET === 'undefined' || !EXAM_SET.questions) {
      alert('Exam data not found. Please return to the home page and try again.');
      window.location.href = 'index.html';
      return;
    }

    questions = EXAM_SET.questions;
    timerSecs = (EXAM_SET.timeLimit || 90) * 60;

    renderQuestion();
    renderProgress();
    startTimer();

    // Show header submit button immediately
    document.getElementById('btn-submit-header').style.display = 'block';

    // Prevent accidental form submission on Enter
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); }
    });
  }

  // ─── Timer ──────────────────────────────────────────────────
  function startTimer() {
    renderTimer();
    timerHandle = setInterval(function () {
      timerSecs--;
      renderTimer();
      if (timerSecs <= 0) {
        clearInterval(timerHandle);
        submitExam(true);
      }
    }, 1000);
  }

  function renderTimer() {
    var el   = document.getElementById('timer');
    var mins = Math.floor(timerSecs / 60);
    var secs = timerSecs % 60;
    el.textContent = pad2(mins) + ':' + pad2(secs);

    el.className = '';
    if (timerSecs > 600) {
      el.classList.add('timer-green');
    } else if (timerSecs > 120) {
      el.classList.add('timer-orange');
    } else {
      el.classList.add('timer-red');
    }
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  // ─── Render Question ────────────────────────────────────────
  function renderQuestion() {
    var q = questions[currentIdx];
    if (!q) return;

    // Scenario banner
    var banner = document.getElementById('scenario-banner');
    document.getElementById('scenario-title').textContent = q.scenario;
    document.getElementById('scenario-body').textContent  = q.scenarioContext;

    // Collapse scenario if switching to a different one (keeps it manageable)
    // (user can click to expand)

    // Question meta
    document.getElementById('question-meta').textContent =
      'Q ' + (currentIdx + 1) + ' of ' + questions.length +
      ' · Domain ' + q.domain + ': ' + q.domainName +
      ' · Task ' + q.taskStatement;

    // Question text
    document.getElementById('question-text').textContent = q.question;

    // Options
    var optList = document.getElementById('options-list');
    optList.innerHTML = '';
    var letters = ['A', 'B', 'C', 'D'];
    letters.forEach(function (letter) {
      var text     = q.options[letter];
      var isSelected = answers[q.id] === letter;
      var li       = document.createElement('li');
      li.className = 'option-item' + (isSelected ? ' selected' : '');
      li.setAttribute('data-letter', letter);
      li.innerHTML =
        '<label>' +
          '<input type="radio" name="option" value="' + letter + '"' + (isSelected ? ' checked' : '') + ' />' +
          '<span class="option-letter">' + letter + '</span>' +
          '<span class="option-text">' + escapeHtml(text) + '</span>' +
        '</label>';
      li.addEventListener('click', function () { selectAnswer(letter); });
      optList.appendChild(li);
    });

    // Flag button state
    var flagBtn = document.getElementById('btn-flag');
    if (flagged[q.id]) {
      flagBtn.classList.add('flagged');
      flagBtn.textContent = '⚑ Flagged';
    } else {
      flagBtn.classList.remove('flagged');
      flagBtn.textContent = '⚐ Flag';
    }

    // Prev button
    document.getElementById('btn-prev').disabled = (currentIdx === 0);

    // Next vs Submit on last question
    var isLast = currentIdx === questions.length - 1;
    document.getElementById('btn-next').style.display       = isLast ? 'none'  : 'inline-flex';
    document.getElementById('btn-submit-exam').style.display = isLast ? 'inline-flex' : 'none';
  }

  function selectAnswer(letter) {
    var q = questions[currentIdx];
    answers[q.id] = letter;
    renderQuestion();
    renderProgress();
  }

  // ─── Navigation ─────────────────────────────────────────────
  function navigate(delta) {
    var next = currentIdx + delta;
    if (next < 0 || next >= questions.length) return;
    currentIdx = next;
    renderQuestion();
    renderProgress();
  }

  // ─── Flag ───────────────────────────────────────────────────
  function toggleFlag() {
    var q = questions[currentIdx];
    if (flagged[q.id]) {
      delete flagged[q.id];
    } else {
      flagged[q.id] = true;
    }
    renderQuestion();
    renderProgress();
  }

  // ─── Progress Bar ───────────────────────────────────────────
  function renderProgress() {
    var bar      = document.getElementById('progress-bar');
    var counters = document.getElementById('progress-counters');
    bar.innerHTML = '';

    var answeredCount  = 0;
    var flaggedCount   = 0;
    var unansweredCount = 0;

    questions.forEach(function (q, i) {
      var seg = document.createElement('div');
      seg.className = 'progress-seg';

      if (i === currentIdx) {
        seg.classList.add('current');
      } else if (answers[q.id]) {
        seg.classList.add('answered');
        answeredCount++;
      } else {
        seg.classList.add('unanswered');
        unansweredCount++;
      }

      if (flagged[q.id]) {
        seg.classList.remove('answered', 'unanswered', 'current');
        seg.classList.add('flagged');
        flaggedCount++;
        if (answers[q.id]) answeredCount--;
        if (!answers[q.id]) unansweredCount--;
      }

      // Click segment to jump to that question
      (function (idx) {
        seg.style.cursor = 'pointer';
        seg.title = 'Q' + (idx + 1);
        seg.addEventListener('click', function () {
          currentIdx = idx;
          renderQuestion();
          renderProgress();
        });
      }(i));

      bar.appendChild(seg);
    });

    // Recount more carefully
    var ans = 0, flg = 0, unans = 0;
    questions.forEach(function (q) {
      var isAnswered = !!answers[q.id];
      var isFlagged  = !!flagged[q.id];
      if (isAnswered && !isFlagged) ans++;
      else if (isFlagged) flg++;
      else unans++;
    });

    counters.innerHTML =
      '<span><span class="counter-dot answered"></span>' + ans + ' answered</span>' +
      '<span><span class="counter-dot flagged"></span>' + flg + ' flagged</span>' +
      '<span><span class="counter-dot unanswered"></span>' + unans + ' unanswered</span>';
  }

  // ─── Toggle Scenario ────────────────────────────────────────
  function toggleScenario() {
    var banner = document.getElementById('scenario-banner');
    banner.classList.toggle('expanded');
  }

  // ─── Submit ─────────────────────────────────────────────────
  function submitExam(auto) {
    if (timerHandle) clearInterval(timerHandle);

    var unanswered = questions.filter(function (q) { return !answers[q.id]; }).length;
    if (!auto && unanswered > 0) {
      var ok = confirm(
        unanswered + ' question(s) have not been answered.\n\n' +
        'Submit anyway? Unanswered questions will be marked incorrect.'
      );
      if (!ok) {
        startTimer(); // resume timer
        return;
      }
    }

    var result = {
      setId:     examSetId,
      answers:   answers,
      flagged:   Object.keys(flagged),
      startTime: startTime,
      endTime:   Date.now()
    };

    try {
      sessionStorage.setItem('examResult', JSON.stringify(result));
    } catch (e) {
      alert('Could not save results to sessionStorage: ' + e.message);
      return;
    }

    window.location.href = 'results.html?set=' + encodeURIComponent(examSetId);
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
  window.navigate     = navigate;
  window.toggleFlag   = toggleFlag;
  window.submitExam   = submitExam;
  window.toggleScenario = toggleScenario;

  // ─── Boot ───────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
