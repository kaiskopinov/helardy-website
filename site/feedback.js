/* Helardy feedback form. Prototype, no backend.
   Submit hands off to WhatsApp with the summary prefilled,
   same route as reservar.js. */
(function () {
  'use strict';
  var form = document.getElementById('feedback-form');
  if (!form) return;
  var stars = Array.prototype.slice.call(form.querySelectorAll('.fb-star'));
  var mensaje = document.getElementById('f-mensaje');
  var nombre = document.getElementById('f-nombre');
  var contacto = document.getElementById('f-contacto');
  var eStars = document.getElementById('e-stars');
  var eMensaje = document.getElementById('e-mensaje');
  var done = document.getElementById('feedback-done');
  var doneLink = document.getElementById('done-link');
  var rating = 0;
  var aspects = { comida: '', servicio: '', ambiente: '' };

  function setSummary(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value || '—';
  }

  function paintStars() {
    stars.forEach(function (s) {
      var n = parseInt(s.getAttribute('data-stars'), 10);
      s.classList.toggle('is-on', n <= rating);
      s.setAttribute('aria-checked', n === rating ? 'true' : 'false');
    });
    setSummary('s-stars', rating ? rating + ' ★' : '');
  }

  stars.forEach(function (s) {
    s.addEventListener('click', function () {
      rating = parseInt(s.getAttribute('data-stars'), 10);
      eStars.hidden = true;
      eMensaje.hidden = true;
      paintStars();
    });
  });

  Array.prototype.forEach.call(form.querySelectorAll('.fb-chips'), function (box) {
    var aspect = box.getAttribute('data-aspect');
    var chips = Array.prototype.slice.call(box.querySelectorAll('.fb-chip'));
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var was = chip.getAttribute('aria-pressed') === 'true';
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', was ? 'false' : 'true');
        aspects[aspect] = was ? '' : chip.getAttribute('data-value');
        setSummary('s-' + aspect, aspects[aspect]);
      });
    });
  });

  mensaje.addEventListener('input', function () {
    if (mensaje.value.trim()) eMensaje.hidden = true;
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var text = mensaje.value.trim();
    if (!rating && !text) {
      eStars.hidden = false;
      eMensaje.hidden = false;
      stars[0].focus();
      return;
    }
    var lines = ['Hola Helardy, os dejo mi opinión de la visita:'];
    if (rating) lines.push('Valoración: ' + rating + ' de 5 estrellas');
    if (aspects.comida) lines.push('Comida: ' + aspects.comida);
    if (aspects.servicio) lines.push('Servicio: ' + aspects.servicio);
    if (aspects.ambiente) lines.push('Ambiente: ' + aspects.ambiente);
    if (text) lines.push('Mensaje: ' + text);
    if (nombre.value.trim()) lines.push('Nombre: ' + nombre.value.trim());
    if (contacto.value.trim()) lines.push('Contacto: ' + contacto.value.trim());
    var url = 'https://wa.me/34650629771?text=' +
      encodeURIComponent(lines.join('\n'));
    doneLink.href = url;
    window.open(url, '_blank', 'noopener');
    done.hidden = false;
    done.focus();
  });

  paintStars();
})();
