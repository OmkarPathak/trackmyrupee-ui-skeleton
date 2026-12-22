/**
 * Theme switch (light / dark), shared by every ".theme-toggle-btn" in the shell.
 * The first paint is handled by the tiny inline script in each page's <head>, so there is no flash.
 * Ported from TrackMyRupee's static/js/app_base.js.
 */
(function () {
  function setTheme(t) { document.documentElement.setAttribute('data-bs-theme', t); }
  function updateIcon(t) {
    document.querySelectorAll('.theme-icon-active').forEach(function (i) {
      i.classList.toggle('bi-sun-fill', t === 'dark');
      i.classList.toggle('bi-moon-stars-fill', t !== 'dark');
    });
    document.querySelectorAll('.theme-toggle-btn').forEach(function (b) {
      if (b.dataset.iconOnly) b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    });
  }
  window.addEventListener('DOMContentLoaded', function () {
    updateIcon(document.documentElement.getAttribute('data-bs-theme'));
    document.querySelectorAll('.theme-toggle-btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var next = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', next); setTheme(next); updateIcon(next);
      });
    });
  });
})();
