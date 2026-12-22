/** Fills the dark marketing panel of the auth pages from window.APP.auth and the brand from window.APP (js/config.js). */
(function () {
  var A = window.APP, set = function (id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  document.querySelectorAll('[data-app-name]').forEach(function (e) { e.textContent = A.name; });
  document.querySelectorAll('[data-app-logo]').forEach(function (e) { e.src = A.logo; });
  set('auth-headline', esc(A.auth.headline));
  set('auth-subheadline', esc(A.auth.subheadline));
  set('auth-points', A.auth.points.map(function (p) { return '<li class="d-flex align-items-center gap-2 mb-2"><i class="bi bi-check-circle-fill" style="color:#5DCAA5"></i><span>' + esc(p) + '</span></li>'; }).join(''));
  set('auth-proof', esc(A.auth.proof));
})();
