/**
 * UI helpers: toasts, confirm dialog, button loading state.
 * Uses the TrackMyRupee classes from css/toasts.css and css/base.css, and Bootstrap's Modal.
 *
 *   UI.toast('Saved', { tone: 'success' });                       // success | danger | warning | info
 *   UI.toast('Expense deleted', { action: { label: 'Undo', onClick: () => ... } });
 *   UI.confirm({ title: 'Delete expense?', message: '...', confirmLabel: 'Delete', tone: 'danger' })
 *     .then(ok => { if (ok) ... });                               // tone: 'danger' (red) | 'primary' (green)
 *   UI.setLoading(button, true, 'Saving...');  UI.setLoading(button, false);
 *   UI.badge('Paid', { tone: 'success' });  UI.status('overdue');   // badge HTML strings (see the Badges section below)
 *
 * Declarative confirm (no JS needed): put data-confirm on a button, link or submit button.
 *   <button data-confirm="Delete this item?" data-confirm-title="Delete" data-confirm-label="Delete" data-confirm-tone="danger">
 * A link then navigates, a submit button submits its form; anything else fires a "confirmed" event on the element.
 */
(function () {
  var ICONS = { success: 'check-circle-fill', danger: 'exclamation-circle-fill', warning: 'exclamation-triangle-fill', info: 'info-circle-fill' };

  /* ---------- Toasts ---------- */
  function region() {
    var r = document.getElementById('toast-region');
    if (!r) {
      r = document.createElement('div');
      r.id = 'toast-region'; r.className = 'tmr-toast-region';
      r.setAttribute('role', 'region'); r.setAttribute('aria-label', 'Notifications'); r.setAttribute('aria-live', 'polite');
      document.body.appendChild(r);
    }
    return r;
  }
  function toast(message, opts) {
    opts = opts || {};
    var tone = opts.tone || 'success', ms = opts.ms == null ? 4000 : opts.ms, timer;
    var el = document.createElement('div');
    el.className = 'tmr-toast tmr-toast--' + tone;
    el.setAttribute('role', tone === 'danger' || tone === 'warning' ? 'alert' : 'status');
    var icon = document.createElement('span'); icon.className = 'tmr-toast__icon'; icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<i class="bi bi-' + (ICONS[tone] || ICONS.info) + '"></i>'; el.appendChild(icon);
    var msg = document.createElement('span'); msg.className = 'tmr-toast__msg'; msg.textContent = message; msg.title = message; el.appendChild(msg);
    function dismiss() { clearTimeout(timer); if (el.parentNode) el.parentNode.removeChild(el); }
    if (opts.action) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tmr-toast__btn'; b.textContent = opts.action.label;
      b.addEventListener('click', function () { dismiss(); if (opts.action.onClick) opts.action.onClick(); });
      el.appendChild(b);
    }
    var x = document.createElement('button'); x.type = 'button'; x.className = 'tmr-toast__x'; x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>'; x.addEventListener('click', dismiss); el.appendChild(x);
    var r = region(); while (r.children.length >= 4) r.removeChild(r.firstChild);   // never stack more than four
    r.appendChild(el);
    if (ms > 0) {
      timer = setTimeout(dismiss, ms);
      el.addEventListener('mouseenter', function () { clearTimeout(timer); });
      el.addEventListener('mouseleave', function () { timer = setTimeout(dismiss, 2000); });
    }
    return { dismiss: dismiss };
  }

  /* ---------- Confirm dialog ---------- */
  var modalEl, modal, resolver, opener;
  function ensureModal() {
    if (modalEl) return;
    document.body.insertAdjacentHTML('beforeend',
      '<div class="modal fade" id="uiConfirmModal" tabindex="-1" aria-labelledby="uiConfirmTitle" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content border-0 shadow rounded-4">' +
      '<div class="modal-header border-bottom-0 pb-0"><h2 class="modal-title h5 fw-bold d-flex align-items-center gap-2" id="uiConfirmTitle"><i class="bi bi-exclamation-triangle-fill text-danger" id="uiConfirmIcon"></i><span></span></h2>' +
      '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>' +
      '<div class="modal-body py-3"><p class="mb-0 text-secondary" id="uiConfirmBody"></p></div>' +
      '<div class="modal-footer border-top-0 pt-2 pb-3"><button type="button" class="btn btn-action-cancel" data-bs-dismiss="modal" id="uiConfirmCancel">Cancel</button>' +
      '<button type="button" class="btn btn-action-danger" id="uiConfirmOk">Delete</button></div></div></div></div>');
    modalEl = document.getElementById('uiConfirmModal');
    modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    document.getElementById('uiConfirmOk').addEventListener('click', function () { var r = resolver; resolver = null; if (r) r(true); modal.hide(); });
    // Destructive by default, so the safe choice (Cancel) has the focus when the dialog opens
    modalEl.addEventListener('shown.bs.modal', function () { document.getElementById('uiConfirmCancel').focus(); });
    modalEl.addEventListener('hidden.bs.modal', function () { var r = resolver; resolver = null; if (r) r(false); if (opener && opener.focus && document.contains(opener)) opener.focus(); opener = null; });
  }
  function confirmDialog(o) {
    o = o || {}; ensureModal();
    var calm = o.tone === 'primary';
    modalEl.querySelector('.modal-title span').textContent = o.title || 'Confirm Delete';
    document.getElementById('uiConfirmBody').textContent = o.message || 'Are you sure you want to delete this item? This action cannot be undone.';
    var ok = document.getElementById('uiConfirmOk');
    ok.textContent = o.confirmLabel || 'Delete';
    ok.classList.toggle('btn-action-danger', !calm); ok.classList.toggle('btn-action-primary', calm);
    var icon = document.getElementById('uiConfirmIcon'); icon.setAttribute('aria-hidden', 'true');
    icon.className = 'bi ' + (calm ? 'bi-question-circle-fill text-primary' : 'bi-exclamation-triangle-fill text-danger');
    document.getElementById('uiConfirmCancel').textContent = o.cancelLabel || 'Cancel';
    opener = document.activeElement;   // put focus back here when the dialog closes
    return new Promise(function (resolve) { resolver = resolve; modal.show(); });
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-confirm]');
    if (!el || el.dataset.confirmed === '1') return;
    e.preventDefault();
    confirmDialog({ title: el.dataset.confirmTitle, message: el.dataset.confirm, confirmLabel: el.dataset.confirmLabel, tone: el.dataset.confirmTone }).then(function (ok) {
      if (!ok) return;
      if (el.tagName === 'A' && el.href) { window.location.href = el.href; }
      else if (el.form && el.type === 'submit') { el.dataset.confirmed = '1'; el.form.requestSubmit(el); delete el.dataset.confirmed; }
      else { el.dispatchEvent(new CustomEvent('confirmed', { bubbles: true })); }
    });
  });

  /* ---------- Button loading state ---------- */
  function setLoading(btn, on, text) {
    if (!btn) return;
    if (on) {
      if (btn.dataset.originalContent == null) btn.dataset.originalContent = btn.innerHTML;
      var hasText = btn.textContent.trim().length > 0;
      btn.style.width = getComputedStyle(btn).width;
      btn.classList.add('disabled'); btn.setAttribute('aria-disabled', 'true'); btn.style.pointerEvents = 'none';
      btn.innerHTML = '<span class="spinner-border spinner-border-sm' + (hasText ? ' me-1' : '') + '" role="status" aria-hidden="true"></span>' + (hasText ? (text || 'Processing...') : '');
    } else if (btn.dataset.originalContent != null) {
      btn.innerHTML = btn.dataset.originalContent; delete btn.dataset.originalContent;
      btn.style.width = ''; btn.style.pointerEvents = ''; btn.classList.remove('disabled'); btn.removeAttribute('aria-disabled');
    }
  }


  /* ---------- Badges ----------
   *   UI.badge('Paid', { tone: 'success' })                        soft badge (default)
   *   UI.badge('Overdue', { tone: 'danger', variant: 'solid', dot: true, icon: 'exclamation-circle' })
   *   UI.status('paid')                                            badge from the STATUS map below (edit it for your app)
   * variant: soft | solid | outline.  Text is always escaped. */
  var STATUS = {
    paid: { label: 'Paid', tone: 'success' }, pending: { label: 'Pending', tone: 'warning' }, overdue: { label: 'Overdue', tone: 'danger' },
    active: { label: 'Active', tone: 'success' }, paused: { label: 'Paused', tone: 'secondary' }, draft: { label: 'Draft', tone: 'secondary' },
    new: { label: 'New', tone: 'info' }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function badge(text, o) {
    o = o || {}; var tone = o.tone || 'secondary', v = o.variant || 'soft';
    var cls = 'badge ' + (v === 'solid' ? 'badge-solid-' : v === 'outline' ? 'badge-outline-' : 'badge-soft-') + tone + (o.dot ? ' badge-dot' : '') + (o.size ? ' badge-' + o.size : '');
    return '<span class="' + cls + '">' + (o.icon ? '<i class="bi bi-' + esc(o.icon) + '" aria-hidden="true"></i>' : '') + esc(text) + '</span>';
  }
  function status(key, o) { var s = STATUS[key] || { label: key, tone: 'secondary' }; return badge(s.label, Object.assign({ tone: s.tone, dot: true }, o || {})); }

  window.UI = { toast: toast, confirm: confirmDialog, setLoading: setLoading, badge: badge, status: status, STATUS: STATUS };
})();
