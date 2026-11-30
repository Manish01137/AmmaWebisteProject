// Mobile menu toggle shared by every page.
document.querySelectorAll('.burger').forEach(function (btn) {
  var menu = document.getElementById(btn.getAttribute('aria-controls'));
  if (!menu) return;
  function set(open) {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', function (e) { if (!btn.contains(e.target) && !menu.contains(e.target)) set(false); });
  matchMedia('(min-width: 901px)').addEventListener('change', function (e) { if (e.matches) set(false); });
});
