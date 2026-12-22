/**
 * Renders the app shell (desktop sidebar + top bar, mobile bottom bar + sheets, ⌘K page finder)
 * from window.APP (js/config.js). Markup and class names are identical to TrackMyRupee's
 * templates/components/sidebar.html and navbar.html, so css/style.css styles it unchanged.
 *
 * Usage: <body data-page="home" class="d-flex flex-column min-vh-100 is-authenticated has-sidebar">
 *        then <script src="js/layout.js"></script> as the first thing in <body>. data-page must match an `id` in config.js.
 */
(function () {
  var A = window.APP, page = document.body.dataset.page || '';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var initials = function (n) { return n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); };
  var all = []; A.sidebar.forEach(function (g) { g.items.forEach(function (i) { all.push(i); }); });

  /* ---------- Desktop sidebar ---------- */
  function sideLink(i, extra) {
    return '<a href="' + i.href + '" class="nav-link d-flex align-items-center gap-3 rounded-3' + (extra || '') + (i.id === page ? ' active' : '') + '" title="' + esc(i.label) + '"' + (i.id === page ? ' aria-current="page"' : '') + '>' +
      '<i class="bi bi-' + i.icon + ' fs-5"></i><span class="nav-text">' + esc(i.label) + '</span>' +
      (i.badge ? '<span class="badge badge-soft-' + i.badge.tone + ' ms-auto nav-text" style="font-size: 0.75rem;">' + esc(i.badge.text) + '</span>' : '') + '</a>';
  }
  function sideItem(i) {
    if (!i.add) return sideLink(i);
    return '<div class="d-flex align-items-center position-relative px-0">' + sideLink(i, ' flex-grow-1') +
      '<a href="' + i.add.href + '" class="btn-sidebar-add nav-text me-2" title="' + esc(i.add.title) + '"><i class="bi bi-plus-lg"></i><span>Add</span></a></div>';
  }
  var navHtml = A.sidebar.map(function (g, n) {
    return '<div class="sidebar-section sidebar-section-title px-3 ' + (n ? 'mt-3' : 'mt-2') + ' mb-2">' + esc(g.section) + '</div>' + g.items.map(sideItem).join('');
  }).join('');

  var sidebar =
    '<aside class="sidebar d-none d-lg-flex flex-column" id="sidebar" aria-label="Sidebar">' +
      '<div class="sidebar-header d-flex align-items-center px-3 py-4">' +
        '<a href="index.html" class="sidebar-brand d-flex align-items-center gap-2 text-decoration-none">' +
          '<img src="' + A.logo + '" alt="" aria-hidden="true" width="32" height="32" class="rounded-3 shadow-sm">' +
          '<span class="brand-text fw-bold fs-5 text-body">' + esc(A.name) + '</span></a>' +
        '<button class="btn btn-link link-body-emphasis ms-auto p-0 sidebar-toggle d-none d-lg-block" id="sidebarCollapse" aria-label="Collapse sidebar" title="Collapse sidebar" aria-expanded="true"><i class="bi bi-chevron-left"></i></button>' +
      '</div>' +
      '<div class="px-3 mb-3 sidebar-search-container">' +
        '<button class="btn btn-search-trigger d-flex align-items-center justify-content-between w-100 py-2 px-3 border rounded-3 text-secondary bg-body-tertiary shadow-none" id="sidebarSearchTrigger" type="button" data-bs-toggle="modal" data-bs-target="#pageSearchModal" onclick="window.togglePageSearchModal()" title="Find a page (⌘K)" aria-keyshortcuts="Control+K Meta+K">' +
          '<div class="d-flex align-items-center gap-2 overflow-hidden"><i class="bi bi-search flex-shrink-0 fs-6" aria-hidden="true"></i><span class="nav-text small text-truncate">Find a page</span></div>' +
          '<kbd class="nav-text badge bg-body border text-secondary fw-normal px-1.5 py-1 flex-shrink-0 command-kbd" style="font-size: 0.75rem; font-family: inherit;">⌘ K</kbd>' +
        '</button></div>' +
      '<div class="sidebar-content flex-grow-1 overflow-y-auto px-0"><nav class="nav flex-column gap-1" aria-label="Main Navigation">' + navHtml + '</nav></div>' +
      '<div class="sidebar-footer border-top p-3 mt-auto"><div class="dropdown">' +
        '<a href="#" class="d-flex align-items-center text-decoration-none dropdown-toggle no-arrow p-1 rounded-3 hover-bg" data-bs-toggle="dropdown" aria-expanded="false" id="sidebarUserDropdown">' +
          '<div class="rounded-circle text-primary fw-bold border d-flex align-items-center justify-content-center bg-primary-subtle shadow-sm flex-shrink-0" style="width: 40px; height: 40px; font-size: 1rem;">' + initials(A.user.name) + '</div>' +
          '<div class="ms-3 nav-text overflow-hidden flex-grow-1"><div class="fw-bold text-body text-truncate mb-1" style="font-size: 1rem; line-height: 1.2;">' + esc(A.user.name) + '</div>' +
          '<div class="text-muted text-truncate" style="font-size: 0.8rem; line-height: 1.2;">' + esc(A.user.plan) + ' plan</div></div></a>' +
        '<ul class="dropdown-menu shadow-lg border-0 mb-3" aria-labelledby="sidebarUserDropdown" style="min-width: 220px; border-radius: 12px; transform: translateY(-10px);">' +
          '<li><div class="px-3 py-2 border-bottom"><div class="mb-0 fw-bold text-truncate" style="font-size: 0.9rem;">' + esc(A.user.name) + '</div><small class="text-muted d-block text-truncate mt-1" style="font-size: 0.75rem;">' + esc(A.user.email) + '</small></div></li>' +
          '<li><a class="dropdown-item rounded d-flex align-items-center gap-3 py-2" href="settings.html"><i class="bi bi-gear text-muted"></i><span>Settings</span><span class="ms-auto text-muted smaller opacity-50"><i class="bi bi-command"></i></span></a></li>' +
          '<li><button class="dropdown-item rounded d-flex align-items-center gap-3  py-2 theme-toggle-btn" type="button"><i class="bi bi-moon-stars-fill theme-icon-active text-muted"></i><span>Theme</span></button></li>' +
          '<li class="border-top py-2"><button type="button" class="dropdown-item rounded d-flex align-items-center gap-3 text-danger"><i class="bi bi-box-arrow-right"></i><span>Logout</span></button></li>' +
        '</ul></div></div>' +
    '</aside>';

  /* ---------- ⌘K page finder ---------- */
  var finder =
    '<div class="modal fade" id="pageSearchModal" tabindex="-1" role="dialog" aria-label="Find a page" aria-hidden="true"><div class="modal-dialog modal-dialog-top modal-md mt-5"><div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">' +
      '<div class="modal-header border-bottom px-3 py-2 bg-body-tertiary"><div class="input-group input-group-lg border-0 shadow-none"><span class="input-group-text bg-transparent border-0 pe-2 text-secondary"><i class="bi bi-search fs-5"></i></span>' +
      '<input type="text" id="pageSearchInput" class="form-control bg-transparent border-0 shadow-none ps-1 fs-6" placeholder="Find a page..." autocomplete="off" aria-label="Search pages"></div>' +
      '<button type="button" class="btn-close me-1" data-bs-dismiss="modal" aria-label="Close"></button></div>' +
      '<div class="modal-body p-2" style="max-height: 380px; overflow-y: auto;" id="pageSearchResults">' +
        '<div class=" text-muted fw-bold px-3 py-2" style="font-size: 0.75rem; ">Navigation Links</div>' +
        '<div class="list-group list-group-flush border-0" id="pageSearchList">' +
        all.map(function (i) {
          return '<a href="' + i.href + '" class="list-group-item list-group-item-action d-flex align-items-center gap-3 border-0 rounded-3 py-2 px-3 search-page-item"><i class="bi bi-' + i.icon + ' fs-5 text-success"></i>' +
            '<div><div class="fw-semibold text-body">' + esc(i.label) + '</div><small class="text-muted" style="font-size: 0.75rem;">' + esc(i.desc || '') + '</small></div>' +
            '<i class="bi bi-arrow-return-left ms-auto text-muted small opacity-50"></i></a>';
        }).join('') +
        '</div><div id="noPageSearchMatches" class="text-center text-muted py-4 d-none" role="status">No pages match</div></div></div></div></div>';

  /* ---------- Desktop top bar ---------- */
  var addDropdown = A.addActions.map(function (a) {
    return '<li><a class="dropdown-item py-2 d-flex align-items-center gap-2" href="' + a.href + '"><span class="add-menu-ico text-' + a.tone + '"><i class="bi bi-' + a.icon + '"></i></span> ' + esc(a.label) + '</a></li>';
  }).join('');
  var topbar =
    '<nav class="navbar navbar-expand-lg sticky-top d-none d-lg-flex bg-body-tertiary" aria-label="Top bar"><div class="d-flex w-100 px-3">' +
      '<div class="collapse navbar-collapse" id="navbarContent">' +
        (A.greeting ? '<div class="d-none d-lg-flex align-items-center gap-2 py-2 px-3 rounded-pill me-auto"><span class="text-body-secondary small">' + esc(A.greeting) + ',</span><span class="fw-bold text-body" style="font-size: 0.95rem;">' + esc(A.user.name.split(' ')[0]) + '</span></div>' : '<div class="me-auto"></div>') +
        '<ul class="navbar-nav ms-auto align-items-lg-center gap-lg-3">' +
          '<li class="nav-item dropdown d-none d-lg-block ms-2"><a id="tour-add-menu" class="nav-link dropdown-toggle tmr-topbar-action d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false"><i class="bi bi-plus-circle me-2 text-primary" aria-hidden="true"></i><span class="fw-bold">Add</span></a>' +
            '<ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2">' + addDropdown + '</ul></li>' +
          '<li class="nav-item d-none d-lg-block ms-2"><a href="#" class="nav-link tmr-topbar-action d-flex align-items-center" title="Help"><i class="bi bi-question-circle me-2 text-primary" aria-hidden="true"></i><span class="fw-bold">Help</span></a></li>' +
          '<li class="nav-item dropdown d-none d-lg-block ms-2"><a class="nav-link dropdown-toggle no-arrow p-0 d-flex align-items-center justify-content-center position-relative" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Notifications" style="width: 38px; height: 38px;"><i class="bi bi-bell fs-6"></i>' +
            '<span class="position-absolute translate-middle badge rounded-pill bg-danger border border-light visually-hidden" id="notification-badge" style="top: 5px; right: -5px; font-size: 0.75rem; padding: 0.25em 0.4em;">0<span class="visually-hidden">New alerts</span></span></a>' +
            '<ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-0" style="width: 320px; max-height: 480px; overflow-y: auto;">' +
              '<li><div class="px-3 py-2 border-bottom d-flex justify-content-between align-items-center"><h6 class="mb-0 fw-bold">Notifications</h6></div></li>' +
              '<li><a class="dropdown-item py-3 text-center text-muted small" href="#">No new notifications</a></li>' +
              '<li><hr class="dropdown-divider my-0"></li><li><a class="dropdown-item py-2 text-center small text-primary fw-bold" href="#">View All</a></li></ul></li>' +
        '</ul></div></div></nav>';

  /* ---------- Mobile bottom bar + sheets ---------- */
  var bottom =
    '<nav class="mobile-bottom-nav d-lg-none" aria-label="Mobile Navigation"><div class="mobile-nav-capsule">' +
      A.bottomNav.map(function (i) {
        var on = i.id === page;
        return '<a href="' + i.href + '" class="mobile-nav-item' + (on ? ' active' : '') + '" title="' + esc(i.label) + '" aria-label="' + esc(i.label) + '"' + (on ? ' aria-current="page"' : '') + '><i class="bi bi-' + (on ? i.iconActive : i.icon) + '"></i><span class="mobile-nav-label">' + esc(i.label) + '</span></a>';
      }).join('') +
      '<button class="mobile-nav-item mobile-nav-item-more position-relative" type="button" data-bs-toggle="offcanvas" data-bs-target="#moreMenuSheet" aria-controls="moreMenuSheet" title="More" aria-label="More"><i class="bi bi-grid"></i><span class="mobile-nav-label">More</span></button>' +
    '</div>' +
    '<a id="global-fab" href="#" role="button" class="mobile-fab-btn" data-bs-toggle="offcanvas" data-bs-target="#addActionsSheet" aria-controls="addActionsSheet" title="Add" aria-label="Add"><i class="bi bi-plus-lg"></i></a></nav>';

  var closeBtn = '<button type="button" class="btn-close-drawer ms-auto" data-bs-dismiss="offcanvas" aria-label="Close"><i class="bi bi-x-lg"></i></button>';
  var addSheet =
    '<div class="offcanvas offcanvas-bottom mobile-bottom-sheet d-lg-none" tabindex="-1" id="addActionsSheet" aria-labelledby="addActionsSheetLabel"><div class="drawer-handle-pill"></div>' +
      '<div class="offcanvas-header border-bottom-0 pt-2 pb-3 px-3 w-100 d-flex align-items-center justify-content-between"><div class="d-flex align-items-center gap-2"><i class="bi bi-plus-circle-fill fs-4 text-primary"></i><h5 class="offcanvas-title fw-bold mb-0" id="addActionsSheetLabel">Add New</h5></div>' + closeBtn + '</div>' +
      '<div class="offcanvas-body p-3 pt-0"><div class="d-flex flex-column gap-1">' +
      A.addActions.map(function (a) {
        return '<a href="' + a.href + '" class="drawer-action-item"><div class="drawer-icon-badge bg-' + a.tone + ' bg-opacity-10 text-' + a.tone + '"><i class="bi bi-' + a.icon + '"></i></div>' +
          '<div class="flex-grow-1"><div class="fw-semibold">' + esc(a.label) + '</div><small class="text-muted" style="font-size: 0.75rem;">' + esc(a.desc) + '</small></div><i class="bi bi-chevron-right text-muted opacity-50 small"></i></a>';
      }).join('') + '</div></div></div>';

  var tile = function (t, small) {
    var inner = '<i class="bi bi-' + (t.theme ? 'moon-stars-fill theme-icon-active' : t.icon) + ' text-' + (t.tone || 'secondary') + '"></i>' +
      (t.dot ? '<span class="position-absolute top-0 start-50 translate-middle p-1 bg-danger border border-light rounded-circle" style="margin-top: 10px; margin-left: 10px;"><span class="visually-hidden">New alerts</span></span>' : '') +
      '<span class="mmt-label">' + esc(t.label) + '</span>';
    var cls = 'mmt' + (small ? ' mmt--small' : '') + ' mobile-grid-item' + (t.id && t.id === page ? ' active' : '');
    return '<div class="col">' + (t.theme
      ? '<button class="' + cls + ' btn btn-link border-0 theme-toggle-btn" type="button">' + inner + '</button>'
      : '<a href="' + t.href + '" class="' + cls + (t.dot ? ' position-relative' : '') + '"' + (t.id && t.id === page ? ' aria-current="page"' : '') + '>' + inner + '</a>') + '</div>';
  };
  var moreSheet =
    '<div class="offcanvas offcanvas-bottom mobile-bottom-sheet d-lg-none" tabindex="-1" id="moreMenuSheet" aria-labelledby="moreMenuSheetLabel" style="height: 75vh !important;"><div class="drawer-handle-pill"></div>' +
      '<div class="offcanvas-header border-bottom-0 pt-2 pb-3 px-3 w-100 d-flex align-items-center justify-content-between"><div class="d-flex align-items-center gap-2"><img src="' + A.logo + '" alt="" aria-hidden="true" width="28" height="28" class="rounded-2"><h5 class="offcanvas-title fw-bold mb-0" id="moreMenuSheetLabel">' + esc(A.name) + '</h5></div>' + closeBtn + '</div>' +
      '<div class="offcanvas-body p-0" style="overflow-y: auto; overflow-x: hidden;">' +
        '<div class="px-4 py-4 border-bottom"><div class="d-flex align-items-center gap-3">' +
          '<div class="profile-avatar rounded-circle bg-primary-subtle text-primary fw-bold border d-flex align-items-center justify-content-center shadow-sm" style="width: 52px; height: 52px; font-size: 1.1rem;">' + initials(A.user.name) + '</div>' +
          '<div class="overflow-hidden flex-grow-1"><h6 class="mb-0 fw-bold text-truncate">' + esc(A.user.name) + '</h6><small class="text-muted text-truncate d-block">' + esc(A.user.email) + '</small></div>' +
          '<div class="ms-auto"><span class="tmr-tier tmr-tier--free">' + esc(A.user.plan.toUpperCase()) + '</span></div></div></div>' +
        '<style>.mobile-grid-item{transition:background-color .2s,color .2s}.mobile-grid-item:active,.mobile-grid-item:hover{background-color:var(--bs-tertiary-bg)}.mobile-grid-item.active{background-color:transparent!important;color:#0F7657!important;font-weight:600}.mobile-grid-item.active i{color:#0F7657!important}[data-bs-theme="dark"] .mobile-grid-item.active,[data-bs-theme="dark"] .mobile-grid-item.active i{color:#5DCAA5!important}' +
        '.mmt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3rem;width:100%;min-height:84px;padding:.6rem .25rem;border-radius:.75rem;text-decoration:none}.mmt i{font-size:1.6rem;line-height:1}.mmt .mmt-label{font-size:.8rem;font-weight:500;line-height:1.2;text-align:center;color:var(--bs-body-color)}.mmt--small{min-height:66px}.mmt--small i{font-size:1.35rem}.mmt--small .mmt-label{font-size:.75rem}.mmt-footer{border-top:1px solid var(--bs-border-color-translucent)}#moreMenuSheet .offcanvas-body .row{margin-left:0;margin-right:0}</style>' +
        '<div class="pb-3 mt-2">' +
        A.moreGroups.map(function (g) {
          return '<div class="px-4 pt-3 pb-2 fw-bold text-muted" style="font-size: 0.75rem; ">' + esc(g.title) + '</div><div class="row row-cols-3 g-2 px-3 mb-1">' + g.tiles.map(function (t) { return tile(t, false); }).join('') + '</div>';
        }).join('') +
        '<div class="row row-cols-' + A.moreFooter.length + ' g-2 px-3 mt-2 pt-3 mmt-footer">' + A.moreFooter.map(function (t) { return tile(t, true); }).join('') + '</div>' +
        '<div class="m-0 px-3 mt-1"><button type="button" class="btn btn-link text-danger text-decoration-none w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-medium"><i class="bi bi-box-arrow-right" aria-hidden="true"></i>Logout</button></div>' +
      '</div></div></div>';

  var spacing = '<style>@media (max-width: 991.98px){body{padding-bottom:calc(90px + env(safe-area-inset-bottom,0px))!important}}.offcanvas-backdrop{--bs-backdrop-opacity:.22}.offcanvas-backdrop.show{opacity:.22}</style>';

  document.body.insertAdjacentHTML('afterbegin', '<a class="skip-link" href="#main">Skip to main content</a><div id="global-progress-bar" class="htmx-indicator"></div>' + sidebar + finder + topbar + bottom + addSheet + moreSheet + spacing);
  // Icons are decoration (every control has a text label): hide them from screen readers
  document.querySelectorAll('i.bi:not([aria-hidden])').forEach(function (i) { i.setAttribute('aria-hidden', 'true'); });
  var mainEl = document.querySelector('main'); if (mainEl && !mainEl.id) { mainEl.id = 'main'; mainEl.setAttribute('tabindex', '-1'); }
})();
