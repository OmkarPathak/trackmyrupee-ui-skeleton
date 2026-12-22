/**
 * Auth form behaviour: accessible inline validation + a loading state on submit.
 * - Every [required] field is checked on submit; each error is linked with aria-describedby and aria-invalid,
 *   and the first invalid field gets focus.
 * - Valid forms show the button spinner (UI.setLoading). This skeleton has no backend, so it then restores the button:
 *   replace the setTimeout with your real request, and set form `action` / `method`.
 * Add data-error="Custom message" on a field to change its message.
 */
(function () {
  var msg = function (el) {
    if (el.dataset.error) return el.dataset.error;
    if (el.type === 'checkbox') return 'Please tick this box to continue.';
    if (el.validity.typeMismatch && el.type === 'email') return 'Enter a valid email address.';
    return 'This field is required.';
  };
  function setError(el, text) {
    var id = el.id + '-error', fb = document.getElementById(id);
    if (!text) { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); if (fb) fb.remove(); return; }
    if (!fb) { fb = document.createElement('div'); fb.id = id; fb.className = 'invalid-feedback d-block mt-1'; fb.setAttribute('role', 'alert');
      var host = el.closest('.position-relative') || el.closest('.form-check') || el.parentNode; host.insertAdjacentElement('afterend', fb); }
    fb.textContent = text; el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id);
  }
  document.querySelectorAll('form.needs-validation').forEach(function (form) {
    form.addEventListener('input', function (e) { if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) setError(e.target, ''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      form.querySelectorAll('input[required]').forEach(function (el) {
        if (el.checkValidity()) { setError(el, ''); } else { setError(el, msg(el)); if (!first) first = el; }
      });
      if (first) { first.focus(); return; }
      var btn = form.querySelector('button[type="submit"]');
      if (window.UI && btn) { UI.setLoading(btn, true, 'Please wait...'); setTimeout(function () { UI.setLoading(btn, false); form.dispatchEvent(new CustomEvent('auth:valid')); }, 1200); }
      else form.dispatchEvent(new CustomEvent('auth:valid'));
    });
  });
})();
