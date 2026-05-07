/* ============================================================
   theme.js — light/dark theme toggle with persistence
   Initial theme is set via inline script in <head> to avoid
   flash-of-incorrect-theme. This file just wires the button.
   ============================================================ */

(function () {
  'use strict';

  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('ccaf-theme', t); } catch (_) {}
  }

  function toggle() {
    var current = document.documentElement.getAttribute('data-theme') || 'dark';
    setTheme(current === 'dark' ? 'light' : 'dark');
  }

  function wire() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', toggle);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }
}());
