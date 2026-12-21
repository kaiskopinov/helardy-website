/* Helardy blog index filter. Plain JS, no backend.
   Chips: aria-pressed state from Ganache CakeBuilder.tsx chip
   pattern (tartas.css .gn-cb .chip). Filters cards by title text
   and topic group. */
(function () {
  'use strict';
  var q = document.getElementById('blog-q');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.blog-chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.blog-card'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.blog-group'));
  var count = document.getElementById('blog-count');
  var empty = document.getElementById('blog-empty');
  if (!q || !cards.length) return;
  var active = 'all';

  function norm(s) {
    return (s || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function apply() {
    var term = norm(q.value.trim());
    var shown = 0;
    cards.forEach(function (card) {
      var okGroup = active === 'all' || card.getAttribute('data-group') === active;
      var okTerm = !term || norm(card.getAttribute('data-title')).indexOf(term) !== -1;
      var show = okGroup && okTerm;
      card.hidden = !show;
      if (show) shown += 1;
    });
    groups.forEach(function (g) {
      var any = g.querySelector('.blog-card:not([hidden])');
      g.hidden = !any;
    });
    count.textContent = shown + (shown === 1 ? ' tema' : ' temas');
    empty.hidden = shown !== 0;
  }

  q.addEventListener('input', apply);
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      active = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      apply();
    });
  });
  apply();
})();
