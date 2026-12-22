// Copy buttons on code blocks: <button data-copy="#id" data-done="Copied">. Without the Clipboard API the button stays hidden.
// The label sits in an aria-live region, so a screen reader announces "Copied".
(function () {
  if (!navigator.clipboard) return;
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var src = document.querySelector(btn.getAttribute('data-copy'));
    if (!src) return;
    btn.hidden = false;
    var label = btn.querySelector('[data-copy-label]');
    var idle = label ? label.textContent : '';
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(src.textContent.trim()).then(function () {
        if (label) label.textContent = btn.getAttribute('data-done') || idle;
        btn.classList.add('is-done');
        setTimeout(function () { if (label) label.textContent = idle; btn.classList.remove('is-done'); }, 2000);
      }).catch(function () { /* the browser refused the clipboard: the commands stay visible to copy by hand */ });
    });
  });
})();
