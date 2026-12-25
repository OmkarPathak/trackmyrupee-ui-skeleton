/**
 * Unified filter toolbar: search + period + "+ Filter" + sort + removable filter chips.
 * Same look and behaviour on every list page. Works on plain DOM rows, so it fits tables, card lists and grids.
 * Markup it renders and the classes it uses come from css/filters.css (ported from TrackMyRupee).
 *
 *   <div id="toolbar"></div>
 *   <div id="list"> <div class="list-row" data-category="food" data-amount="450" data-date="2026-12-01" data-search="Swiggy dinner">...</div> </div>
 *
 *   TMRFilters.init({
 *     root: '#toolbar', list: '#list', row: '.list-row',         // where to render, where the rows are
 *     search: { placeholder: 'Search expenses' },                 // matches data-search, or the row's text
 *     period: { options: TMRFilters.periods, value: 'all' },      // optional; rows need data-date="YYYY-MM-DD"
 *     filters: [                                                  // each reads the row's data-<key>
 *       { key: 'category', label: 'Category', icon: 'tag', multi: true, options: [{ value: 'food', label: 'Food' }] },
 *       { key: 'status',   label: 'Status',   icon: 'check2-circle', options: [...] }       // single choice
 *     ],
 *     sort: [ { key: 'date-desc', label: 'Date, newest first', attr: 'date', type: 'date', dir: 'desc' },
 *             { key: 'amt-desc',  label: 'Amount, high to low', attr: 'amount', type: 'num', dir: 'desc' } ],   // first = default
 *     count: '#results-count', empty: '#empty-state', url: true,  // optional: live count, empty-state element, keep state in ?query
 *     onChange: function (state, visibleRows) {}                  // optional hook (also fires a "filters:change" DOM event)
 *   });
 *
 * Every dropdown has a search box (type to narrow, Enter picks the first match); filter option: search:false hides it.
 * Keyboard: Arrow keys move in menus, Enter/Space select, Escape closes and returns focus. On a phone every menu is a
 * bottom drawer, and "+ Filter" opens one drawer with all the filters: nothing changes until "Show results".
 */
(function () {
  'use strict';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return typeof s === 'string' ? (r || document).querySelector(s) : s; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function isPhone() { return window.matchMedia('(max-width: 767.98px)').matches; }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d; }

  /* Ready-made period options. range() returns [from, to] as YYYY-MM-DD (null = open). */
  var PERIODS = [
    { value: 'this_month', label: 'This month', range: function () { var n = new Date(); return [iso(new Date(n.getFullYear(), n.getMonth(), 1)), iso(new Date(n.getFullYear(), n.getMonth() + 1, 0))]; } },
    { value: 'last_month', label: 'Last month', range: function () { var n = new Date(); return [iso(new Date(n.getFullYear(), n.getMonth() - 1, 1)), iso(new Date(n.getFullYear(), n.getMonth(), 0))]; } },
    { value: '30d', label: 'Last 30 days', range: function () { return [iso(daysAgo(30)), null]; } },
    { value: '90d', label: 'Last 3 months', range: function () { return [iso(daysAgo(90)), null]; } },
    { value: 'year', label: 'This year', range: function () { return [new Date().getFullYear() + '-01-01', null]; } },
    { value: 'all', label: 'All time', range: function () { return [null, null]; } }
  ];

  var uid = 0;

  function init(cfg) {
    var root = $(cfg.root), list = $(cfg.list);
    if (!root || !list) { console.warn('TMRFilters: root or list not found'); return null; }
    var id = 'tmrf' + (++uid);
    var rowSel = cfg.row || ':scope > *';
    var filters = cfg.filters || [], sorts = cfg.sort || [], period = cfg.period || null;
    var countEl = cfg.count ? $(cfg.count) : null, emptyEl = cfg.empty ? $(cfg.empty) : null;
    var state = { q: '', period: period ? (period.value || 'all') : null, f: {}, sort: sorts.length ? sorts[0].key : null };
    var openPop = null;   // { el, trigger, backdrop }

    function rows() { return Array.prototype.slice.call(list.querySelectorAll(rowSel)); }
    function fdef(key) { return filters.filter(function (f) { return f.key === key; })[0]; }
    function pdef(v) { return period.options.filter(function (o) { return o.value === v; })[0]; }
    function sdef(k) { return sorts.filter(function (s) { return s.key === k; })[0]; }
    function isActive() { return !!state.q || Object.keys(state.f).some(function (k) { return state.f[k].length; }); }

    /* ---------- State <-> URL ---------- */
    function readUrl() {
      if (!cfg.url) return;
      var p = new URLSearchParams(location.search);
      if (p.get('q')) state.q = p.get('q');
      if (period && p.get('period') && pdef(p.get('period'))) state.period = p.get('period');
      if (p.get('sort') && sdef(p.get('sort'))) state.sort = p.get('sort');
      filters.forEach(function (f) { if (p.get(f.key)) state.f[f.key] = p.get(f.key).split(',').filter(function (v) { return f.options.some(function (o) { return o.value === v; }); }); });
    }
    function writeUrl() {
      if (!cfg.url || !window.history.replaceState) return;
      var p = new URLSearchParams();
      if (state.q) p.set('q', state.q);
      if (period && state.period !== (period.value || 'all')) p.set('period', state.period);
      if (sorts.length && state.sort !== sorts[0].key) p.set('sort', state.sort);
      filters.forEach(function (f) { if ((state.f[f.key] || []).length) p.set(f.key, state.f[f.key].join(',')); });
      var qs = p.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    }

    /* ---------- Matching, sorting ---------- */
    function matches(row, skipKey) {
      if (state.q) {
        var hay = (row.getAttribute('data-search') || row.textContent).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      if (period && state.period) {
        var o = pdef(state.period), r = o && o.range ? o.range() : [null, null], d = row.getAttribute('data-date');
        if (d && ((r[0] && d < r[0]) || (r[1] && d > r[1]))) return false;
      }
      for (var i = 0; i < filters.length; i++) {
        var f = filters[i], sel = state.f[f.key] || [];
        if (f.key === skipKey || !sel.length) continue;
        if (sel.indexOf(row.getAttribute('data-' + f.key)) === -1) return false;
      }
      return true;
    }
    function applySort(rs) {
      var s = sdef(state.sort); if (!s) return;
      var sign = s.dir === 'desc' ? -1 : 1;
      var keyed = rs.map(function (r, i) { var v = r.getAttribute('data-' + s.attr) || ''; return { r: r, i: i, v: s.type === 'num' ? parseFloat(v) || 0 : v.toLowerCase() }; });
      keyed.sort(function (a, b) { return (a.v < b.v ? -1 : a.v > b.v ? 1 : 0) * sign || a.i - b.i; });
      keyed.forEach(function (k) { k.r.parentNode.appendChild(k.r); });
    }

    /* ---------- Toolbar markup ---------- */
    function build() {
      var h = '<div class="tmr-toolbar-container" id="' + id + '"><div class="tmr-toolbar-row">';
      if (cfg.search !== false) {
        h += '<div class="tmr-search-box" role="search"><i class="bi bi-search tmr-search-icon" aria-hidden="true"></i>' +
          '<input type="search" class="tmr-search-input" autocomplete="off" placeholder="' + esc((cfg.search && cfg.search.placeholder) || 'Search') + '" aria-label="' + esc((cfg.search && cfg.search.label) || 'Search') + '">' +
          '<button type="button" class="tmr-search-clear-btn" aria-label="Clear search" style="display:none"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>';
      }
      h += '<div class="tmr-toolbar-zones">';
      if (period) h += '<div class="tmr-toolbar-zone"><button type="button" class="tmr-toolbar-btn" data-act="period" aria-haspopup="true" aria-expanded="false"><i class="bi bi-calendar3 tmr-btn-icon" aria-hidden="true"></i><span class="tmr-time-label"></span><i class="bi bi-chevron-down tmr-chevron-icon" aria-hidden="true"></i></button></div>';
      if (filters.length) h += '<div class="tmr-toolbar-zone"><button type="button" class="tmr-toolbar-btn tmr-add-filter-btn" data-act="add" aria-haspopup="true" aria-expanded="false"><i class="bi bi-plus-lg tmr-btn-icon" aria-hidden="true"></i><span>Filter</span></button></div>';
      if (sorts.length) h += '<div class="tmr-toolbar-zone ms-md-auto"><button type="button" class="tmr-toolbar-btn" data-act="sort" aria-haspopup="true" aria-expanded="false" ><i class="bi bi-arrow-down-up tmr-btn-icon" aria-hidden="true"></i><span class="tmr-sort-label"></span><i class="bi bi-chevron-down tmr-chevron-icon" aria-hidden="true"></i></button></div>';
      h += '</div></div><div class="tmr-chip-row" role="list" aria-label="Active filters"></div></div>';
      root.innerHTML = h;
      root.style.position = 'relative';
    }

    var el = {};
    function cache() {
      el.box = $('#' + id, root); el.input = $('.tmr-search-input', root); el.clear = $('.tmr-search-clear-btn', root);
      el.chips = $('.tmr-chip-row', root); el.timeLabel = $('.tmr-time-label', root); el.sortLabel = $('.tmr-sort-label', root);
      el.timeBtn = $('[data-act=period]', root); el.addBtn = $('[data-act=add]', root); el.sortBtn = $('[data-act=sort]', root);
    }

    /* ---------- Chips + labels ---------- */
    function valueText(f) {
      var sel = state.f[f.key] || [], first = f.options.filter(function (o) { return o.value === sel[0]; })[0];
      return (first ? first.label : sel[0]) + (sel.length > 1 ? ' +' + (sel.length - 1) : '');
    }
    function renderChips() {
      var h = '';
      filters.forEach(function (f) {
        if (!(state.f[f.key] || []).length) return;
        h += '<span class="tmr-chip" role="listitem" data-key="' + esc(f.key) + '"><span class="tmr-chip-label">' + esc(f.label) + '</span>' +
          '<button type="button" class="tmr-chip-value-btn" data-act="chip" data-key="' + esc(f.key) + '" aria-haspopup="true" aria-expanded="false" aria-label="' + esc(f.label + ': ' + valueText(f) + '. Change') + '"><span>' + esc(valueText(f)) + '</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button>' +
          '<button type="button" class="tmr-chip-remove-btn" data-act="remove" data-key="' + esc(f.key) + '" aria-label="Remove ' + esc(f.label) + ' filter"><i class="bi bi-x-lg" aria-hidden="true"></i></button></span>';
      });
      if (isActive()) h += '<button type="button" class="tmr-clear-all-btn" data-act="clear-all">Clear all</button>';
      el.chips.innerHTML = h;
      var n = filters.filter(function (f) { return (state.f[f.key] || []).length; }).length;
      if (el.addBtn) {
        el.addBtn.classList.toggle('has-value', n > 0);
        var cnt = el.addBtn.querySelector('.tmr-btn-count');
        if (n && !cnt) { cnt = document.createElement('span'); cnt.className = 'tmr-btn-count'; el.addBtn.appendChild(cnt); }
        if (cnt) { if (n) { cnt.textContent = n; cnt.setAttribute('aria-label', n + ' active'); } else cnt.remove(); }
      }
    }
    function renderLabels() {
      if (el.timeLabel) el.timeLabel.textContent = pdef(state.period).label;
      if (el.sortLabel) { el.sortLabel.textContent = sdef(state.sort).label; el.sortBtn.setAttribute('aria-label', 'Sort: ' + sdef(state.sort).label); }
      el.clear.style.display = state.q ? '' : 'none';
    }

    /* ---------- Apply ---------- */
    function apply(silent) {
      var rs = rows(); applySort(rs);
      var shown = [];
      rs.forEach(function (r) { var m = matches(r); r.hidden = !m; if (m) shown.push(r); });
      renderChips(); renderLabels(); writeUrl();
      if (countEl) countEl.textContent = shown.length === rs.length ? rs.length + (rs.length === 1 ? ' result' : ' results') : shown.length + ' of ' + rs.length + ' results';
      if (emptyEl) emptyEl.hidden = shown.length > 0;
      list.hidden = shown.length === 0 && !!emptyEl;
      if (!silent) {
        if (cfg.onChange) cfg.onChange(state, shown);
        root.dispatchEvent(new CustomEvent('filters:change', { bubbles: true, detail: { state: state, visible: shown.length, total: rs.length } }));
      }
    }

    /* ---------- Popovers ---------- */
    function closePop(returnFocus) {
      if (!openPop) return;
      var p = openPop; openPop = null;
      p.el.remove(); if (p.backdrop) p.backdrop.remove();
      if (p.trigger) { p.trigger.setAttribute('aria-expanded', 'false'); if (returnFocus && document.contains(p.trigger)) p.trigger.focus(); }
    }
    function optionCount(f, value) {
      var n = 0; rows().forEach(function (r) { if (matches(r, f.key) && r.getAttribute('data-' + f.key) === value) n++; }); return n;
    }
    function open(trigger, title, bodyHtml, footerHtml, onClick, focusSel) {
      closePop(false);
      var pop = document.createElement('div');
      pop.className = 'tmr-popover-menu'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', title);
      pop.innerHTML = bodyHtml + (footerHtml || '');
      var back = null, phone = isPhone();
      if (phone) {   // dressed like the More and Add sheets: handle, title, round close button
        pop.classList.add('tmr-drawer'); pop.setAttribute('aria-modal', 'true');
        pop.insertAdjacentHTML('afterbegin', '<div class="tmr-drawer-head"><div class="drawer-handle-pill" aria-hidden="true"></div><div class="tmr-drawer-bar"><span class="tmr-drawer-title">' + esc(title) + '</span>' +
          '<button type="button" class="btn-close-drawer" aria-label="Close"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div></div>');
        pop.querySelector('.btn-close-drawer').addEventListener('click', function (e) { e.stopPropagation(); closePop(true); });
      }
      if (phone) { back = document.createElement('div'); back.className = 'tmr-popover-backdrop'; document.body.appendChild(back); back.addEventListener('click', function () { closePop(true); }); }
      (back ? document.body : root).appendChild(pop);   // phones: attach to <body> so no parent stacking context can put the backdrop above the sheet
      if (!back) {
        var tb = trigger.getBoundingClientRect(), rb = root.getBoundingClientRect();
        pop.style.top = (tb.bottom - rb.top + 6) + 'px';
        var left = tb.left - rb.left; pop.style.left = Math.max(0, Math.min(left, rb.width - pop.offsetWidth)) + 'px';
      }
      trigger.setAttribute('aria-expanded', 'true');
      openPop = { el: pop, trigger: trigger, backdrop: back };
      pop.addEventListener('click', onClick);
      var items = function () { return Array.prototype.slice.call(pop.querySelectorAll('.tmr-popover-item')); };
      pop.addEventListener('keydown', function (e) {
        var it = items(), i = it.indexOf(document.activeElement);
        if (e.key === 'Tab' && phone) {   // the drawer covers the page: keep Tab inside it
          var f = Array.prototype.filter.call(pop.querySelectorAll('button, input'), function (x) { return x.checkVisibility ? x.checkVisibility({ visibilityProperty: true }) : x.offsetParent; });
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
          return;
        }
        if (!it.length && e.key !== 'Escape') return;
        if (e.key === 'ArrowDown') { e.preventDefault(); (it[i + 1] || it[0]).focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); (it[i - 1] || it[it.length - 1]).focus(); }
        else if (e.key === 'Home' && i >= 0) { e.preventDefault(); it[0].focus(); }
        else if (e.key === 'End' && i >= 0) { e.preventDefault(); it[it.length - 1].focus(); }
        else if (e.key === 'Escape') { e.stopPropagation(); closePop(true); }
        else if (e.key === 'Tab' && !pop.contains(e.relatedTarget || document.activeElement)) closePop(false);
      });
      var first = (!phone && focusSel && pop.querySelector(focusSel)) || pop.querySelector('.tmr-popover-item.selected') || pop.querySelector('.tmr-popover-item, .tmr-sheet-head, input');
      if (first) first.focus();
      return pop;
    }

    function itemHtml(o, selected, role, count, extra) {
      return '<button type="button" class="tmr-popover-item' + (selected ? ' selected' : '') + '" role="' + role + '" aria-' + (role === 'menuitemradio' || role === 'menuitemcheckbox' ? 'checked' : 'current') + '="' + (selected ? 'true' : 'false') + '" data-value="' + esc(o.value) + '"' + (extra || '') + '>' +
        '<span><i class="bi bi-check2 tmr-check" aria-hidden="true"></i>' + esc(o.label) + '</span>' + (count != null ? '<span class="tmr-item-count" aria-label="' + count + ' items">' + count + '</span>' : '') + '</button>';
    }

    function openPeriod() {
      var b = period.options.map(function (o) { return itemHtml(o, o.value === state.period, 'menuitemradio'); }).join('');
      open(el.timeBtn, 'Time period', '<div class="tmr-popover-list" role="menu">' + b + '</div>', '', function (e) {
        var it = e.target.closest('.tmr-popover-item'); if (!it) return;
        state.period = it.getAttribute('data-value'); closePop(true); apply();
      });
    }
    function openSort() {
      var b = sorts.map(function (o) { return itemHtml({ value: o.key, label: o.label }, o.key === state.sort, 'menuitemradio'); }).join('');
      open(el.sortBtn, 'Sort by', '<div class="tmr-popover-list" role="menu">' + b + '</div>', '', function (e) {
        var it = e.target.closest('.tmr-popover-item'); if (!it) return;
        state.sort = it.getAttribute('data-value'); closePop(true); apply();
      });
    }
    /* A phone: every filter in one drawer, one section open at a time. Choices are a draft until "Show results" ("Clear all" is immediate). */
    function openSheet() {
      var draft = {}; filters.forEach(function (f) { if ((state.f[f.key] || []).length) draft[f.key] = state.f[f.key].slice(); });
      var openKey = (filters.filter(function (f) { return draft[f.key]; })[0] || filters[0]).key;
      function chosen(f) { return f.options.filter(function (o) { return (draft[f.key] || []).indexOf(o.value) > -1; }).map(function (o) { return o.label; }).join(', '); }
      function total() { var kept = state.f; state.f = draft; var n = rows().filter(function (r) { return matches(r); }).length; state.f = kept; return n; }
      var body = '<div class="tmr-sheet-body">' + filters.map(function (f, i) {
        var on = f.key === openKey, pid = id + '-sheet-' + i;
        return '<div class="tmr-sheet-group" data-key="' + esc(f.key) + '"><button type="button" class="tmr-sheet-head" aria-expanded="' + on + '" aria-controls="' + pid + '"><span class="tmr-sheet-label">' + esc(f.label) + '</span>' +
          '<span class="tmr-sheet-chosen">' + esc(chosen(f)) + '</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button>' +
          '<div class="tmr-sheet-panel' + (on ? ' open' : '') + '" id="' + pid + '" role="group" aria-label="' + esc(f.label) + '"><div><div class="tmr-sheet-options">' + f.options.map(function (o) {
            return '<button type="button" class="btn btn-sm rounded-pill fw-semibold px-3 text-nowrap tmr-sheet-chip" aria-pressed="' + ((draft[f.key] || []).indexOf(o.value) > -1) + '" data-value="' + esc(o.value) + '">' + esc(o.label) + '</button>';
          }).join('') + '</div></div></div></div>';
      }).join('') + '</div>';
      var foot = '<div class="tmr-popover-footer tmr-sheet-foot"><button type="button" class="btn btn-action-cancel tmr-sheet-clear">Clear all</button><button type="button" class="btn btn-action-primary tmr-sheet-apply"></button></div>';
      var pop = open(el.addBtn, 'Filter', body, foot, function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var g = b.closest('.tmr-sheet-group');
        if (b.classList.contains('tmr-sheet-head')) {
          var show = b.getAttribute('aria-expanded') !== 'true';
          pop.querySelectorAll('.tmr-sheet-head').forEach(function (h) { var on = show && h === b; h.setAttribute('aria-expanded', String(on)); h.nextElementSibling.classList.toggle('open', on); });
        } else if (b.classList.contains('tmr-sheet-chip')) {
          var f = fdef(g.getAttribute('data-key')), v = b.getAttribute('data-value'), sel = draft[f.key] || [], had = sel.indexOf(v) > -1;
          sel = had ? sel.filter(function (x) { return x !== v; }) : (f.multi ? sel.concat(v) : [v]);
          if (sel.length) draft[f.key] = sel; else delete draft[f.key];
          g.querySelectorAll('.tmr-sheet-chip').forEach(function (c) { c.setAttribute('aria-pressed', String(sel.indexOf(c.getAttribute('data-value')) > -1)); });
          g.querySelector('.tmr-sheet-chosen').textContent = chosen(f); label();
        } else if (b.classList.contains('tmr-sheet-clear')) { state.f = {}; closePop(true); apply(); }
        else if (b.classList.contains('tmr-sheet-apply')) { state.f = draft; closePop(true); apply(); }
      });
      pop.classList.add('tmr-filter-sheet');
      function label() { var n = total(); pop.querySelector('.tmr-sheet-apply').textContent = 'Show ' + n + (n === 1 ? ' result' : ' results'); }
      label();
    }
    function openAdd() {
      if (isPhone()) { openSheet(); return; }
      function body(q) {
        var h = filters.filter(function (f) { return !q || f.label.toLowerCase().indexOf(q.toLowerCase()) > -1; }).map(function (f) {
          var n = (state.f[f.key] || []).length;
          return '<button type="button" class="tmr-popover-item" role="menuitem" data-key="' + esc(f.key) + '" aria-haspopup="true"><span>' + (f.icon ? '<i class="bi bi-' + esc(f.icon) + '" aria-hidden="true"></i>' : '') + esc(f.label) + '</span>' +
            (n ? '<span class="tmr-item-count">' + n + ' selected</span>' : '<i class="bi bi-chevron-right tmr-chevron-icon" aria-hidden="true"></i>') + '</button>';
        }).join('');
        return h || '<div class="tmr-popover-empty" role="status">No matches</div>';
      }
      var head = '<div class="tmr-popover-header"><input type="search" class="tmr-popover-search" placeholder="Search filters" aria-label="Search filters" autocomplete="off"></div>';
      var pop = open(el.addBtn, 'Filter', head + '<div class="tmr-popover-list" role="menu">' + body('') + '</div>', '', function (e) {
        var it = e.target.closest('.tmr-popover-item'); if (it) openFilter(it.getAttribute('data-key'), el.addBtn);
      }, '.tmr-popover-search');
      var s = pop.querySelector('.tmr-popover-search');
      s.addEventListener('input', function () { pop.querySelector('.tmr-popover-list').innerHTML = body(s.value); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f1 = pop.querySelector('.tmr-popover-item'); if (f1) { e.preventDefault(); f1.click(); } } });
    }
    function openFilter(key, trigger) {
      var f = fdef(key), multi = !!f.multi, big = f.search !== false;   // every dropdown has a search box; set search:false on a filter to hide it
      function body(q) {
        var sel = state.f[key] || [], any = false;
        var h = f.options.filter(function (o) { return !q || o.label.toLowerCase().indexOf(q.toLowerCase()) > -1; }).map(function (o) {
          any = true; return itemHtml(o, sel.indexOf(o.value) > -1, multi ? 'menuitemcheckbox' : 'menuitemradio', optionCount(f, o.value));
        }).join('');
        return any ? h : '<div class="tmr-popover-empty" role="status">No matches</div>';
      }
      var head = (isPhone() ? '' : '<div class="tmr-popover-header-row"><span class="tmr-section-label">' + esc(f.label) + '</span></div>') +
        (big ? '<div class="tmr-popover-header"><input type="search" class="tmr-popover-search" placeholder="Search ' + esc(f.label.toLowerCase()) + '" aria-label="Search ' + esc(f.label) + '" autocomplete="off"></div>' : '');
      var foot = '<div class="tmr-popover-footer"><button type="button" class="tmr-popover-footer-btn clear" data-act="pclear">Clear</button><button type="button" class="tmr-popover-footer-btn done" data-act="pdone">Done</button></div>';
      var pop = open(trigger, isPhone() ? f.label : f.label + ' filter', head + '<div class="tmr-popover-list" role="menu">' + body('') + '</div>' + foot, '', function (e) {
        var act = e.target.closest('[data-act]'), it = e.target.closest('.tmr-popover-item');
        if (act && act.getAttribute('data-act') === 'pclear') { delete state.f[key]; closePop(true); apply(); return; }
        if (act && act.getAttribute('data-act') === 'pdone') { closePop(true); return; }
        if (!it) return;
        var v = it.getAttribute('data-value'), sel = (state.f[key] || []).slice(), i = sel.indexOf(v);
        if (multi) { if (i > -1) sel.splice(i, 1); else sel.push(v); } else { sel = i > -1 ? [] : [v]; }
        state.f[key] = sel; apply();
        if (multi) {
          var list2 = pop.querySelector('.tmr-popover-list'), q = (pop.querySelector('.tmr-popover-search') || {}).value || '';
          list2.innerHTML = body(q); var again = list2.querySelector('[data-value="' + v.replace(/"/g, '\\"') + '"]'); if (again) again.focus();
        } else { closePop(true); }
      }, big ? '.tmr-popover-search' : null);
      var s = pop.querySelector('.tmr-popover-search');
      if (s) s.addEventListener('input', function () { pop.querySelector('.tmr-popover-list').innerHTML = body(s.value); });
    }

    /* ---------- Events ---------- */
    function wire() {
      var t; el.input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { state.q = el.input.value.trim(); apply(); }, 120); });
      el.clear.addEventListener('click', function () { el.input.value = ''; state.q = ''; apply(); el.input.focus(); });
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'); if (!b || b.closest('.tmr-popover-menu')) return;
        var act = b.getAttribute('data-act');
        if (openPop && openPop.trigger === b) { closePop(true); return; }
        if (act === 'period') openPeriod();
        else if (act === 'add') openAdd();
        else if (act === 'sort') openSort();
        else if (act === 'chip') openFilter(b.getAttribute('data-key'), b);
        else if (act === 'remove') { var k = b.getAttribute('data-key'); delete state.f[k]; apply(); (el.addBtn || el.input).focus(); }
        else if (act === 'clear-all') { state.f = {}; state.q = ''; el.input.value = ''; apply(); el.input.focus(); }
      });
      document.addEventListener('mousedown', function (e) { if (openPop && !openPop.el.contains(e.target) && !openPop.trigger.contains(e.target) && !(openPop.backdrop && openPop.backdrop === e.target)) closePop(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPop) closePop(true); });
      window.addEventListener('resize', function () { closePop(false); });
    }

    build(); cache(); readUrl(); el.input.value = state.q; wire(); apply(true);
    return {
      state: state, apply: apply,
      reset: function () { state.f = {}; state.q = ''; el.input.value = ''; state.period = period ? (period.value || 'all') : null; state.sort = sorts.length ? sorts[0].key : null; apply(); }
    };
  }

  window.TMRFilters = { init: init, periods: PERIODS };
})();
