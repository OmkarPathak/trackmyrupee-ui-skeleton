/**
 * Renders the public (logged-out) top bar, mobile menu and footer from window.APP.public (js/config.js).
 * Markup and classes match TrackMyRupee's public_navbar.html / public_footer.html (styled by css/style.css).
 * Needs <body class="d-flex flex-column min-vh-100"> and, inside <body>:
 *   <div id="public-nav"></div> ...main content... <div id="public-footer"></div>
 */
(function () {
  var P = window.APP.public, name = window.APP.name;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var nav = document.getElementById('public-nav');
  if (nav) nav.outerHTML =
    '<header class="landing-nav"><div class="container d-flex align-items-center justify-content-between py-3">' +
      '<a class="nav-logo" href="landing.html"><img src="' + P.logo + '" alt="' + esc(name) + ' logo" width="28" height="28"> ' + esc(name) + '</a>' +
      '<nav class="d-none d-lg-flex" aria-label="Main navigation"><ul class="nav-links list-unstyled mb-0 gap-4 d-flex">' +
        P.nav.map(function (l) { return '<li><a href="' + l.href + '" class="text-decoration-none">' + esc(l.label) + '</a></li>'; }).join('') +
        '<li><a href="' + P.login.href + '" class="text-decoration-none">' + esc(P.login.label) + '</a></li>' +
        '<li><a class="nav-cta text-decoration-none" href="' + P.cta.href + '">' + esc(P.cta.label) + '</a></li>' +
      '</ul></nav>' +
      '<div class="mobile-nav-actions d-lg-none d-flex align-items-center gap-3">' +
        '<a href="' + P.login.href + '" style="font-size: 14px; color: var(--ink); text-decoration: none; font-weight: 500;">' + esc(P.login.label) + '</a>' +
        '<button class="hamburger" id="hamburger-btn" aria-label="Menu"><span></span><span></span><span></span></button>' +
      '</div></div></header>' +
    '<nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation">' +
      '<button type="button" id="mobile-menu-close" aria-label="Close menu" style="position: absolute; top: 20px; right: 20px; background: transparent; border: none; font-size: 2rem; line-height: 1; color: var(--ink); cursor: pointer;">&times;</button>' +
      P.nav.map(function (l) { return '<a href="' + l.href + '">' + esc(l.label) + '</a>'; }).join('') +
      '<a href="' + P.cta.href + '" class="nav-cta">' + esc(P.cta.label) + '</a></nav>';

  var foot = document.getElementById('public-footer');
  if (foot) foot.outerHTML =
    '<footer class="landing-footer pt-5 pb-3"><div class="container"><div class="row g-4 justify-content-between">' +
      '<div class="col-lg-3"><div class="footer-brand"><a class="mb-3 d-inline-flex align-items-center gap-2 text-decoration-none fw-bold fs-5 text-body" href="landing.html"><img src="' + P.logo + '" alt="" width="24" height="24"><span>' + esc(name) + '</span></a>' +
        '<p style="font-size: 14px; color: var(--tmr-ink-600); line-height: 1.6;">' + esc(P.tagline) + '</p></div></div>' +
      P.footer.map(function (col) {
        return '<div class="col-6 col-md-3 col-lg-2"><h3 style="font-size: 14px; font-weight: 800; margin-bottom: 20px;">' + esc(col.title) + '</h3>' +
          '<ul class="list-unstyled d-flex flex-column gap-2" style="font-size: 14px;">' +
          col.links.map(function (l) { return '<li><a href="' + l.href + '" class="text-decoration-none text-muted">' + esc(l.label) + '</a></li>'; }).join('') + '</ul></div>';
      }).join('') +
      '</div><hr class="my-4 opacity-10"><div class="footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">' +
      '<p class="mb-0" style="font-size: 13px; color: var(--color-muted-text, #595855);">&copy; ' + new Date().getFullYear() + ' ' + esc(name) + '. ' + esc(P.footnote) + '</p></div></div></footer>';

  function toggle() { var m = document.getElementById('mobile-menu'), h = document.getElementById('hamburger-btn'); if (m) m.classList.toggle('active'); if (h) h.classList.toggle('active'); }
  var h = document.getElementById('hamburger-btn'); if (h) h.addEventListener('click', toggle);
  var x = document.getElementById('mobile-menu-close'); if (x) x.addEventListener('click', toggle);
  document.querySelectorAll('#mobile-menu a').forEach(function (a) { a.addEventListener('click', function () { var m = document.getElementById('mobile-menu'); if (m.classList.contains('active')) toggle(); }); });
})();
