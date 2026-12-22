/* Helardy mobile fullscreen menu.
   Ported from Kai's GSAP React component (21 Dec 2026), vanilla:
   useState isMenuOpen -> open/close state here; GSAP timelines ->
   CSS transitions in menu.css (same ease/durations/staggers);
   shape hover handlers -> touchstart/focus/mouseenter below;
   Escape handler kept. Markup injected so every page (12 main +
   56 blog articles) gets the menu from this one file.
   Labels carry es/en pairs and follow the EN/ES switch through
   the helardy:lang event (i18n.js); overlay is data-no-i18n so
   the dictionary walker never fights this file. */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var navRight = header && header.querySelector(".nav-right");
  if (!header || !navRight || document.querySelector(".menu-btn")) return;

  /* link prefix from this script's own path: "" at root, "../" in blog/ */
  var src = (document.currentScript && document.currentScript.getAttribute("src")) || "";
  var prefix = src.replace(/menu\.js.*$/, "");

  var LINKS = [
    { href: "carta.html",       es: "Carta",       en: "Menu" },
    { href: "tartas.html",      es: "Tartas",      en: "Cakes" },
    { href: "eventos.html",     es: "Eventos",     en: "Events" },
    { href: "clases.html",      es: "Clases",      en: "Classes" },
    { href: "hosteleria.html",  es: "Hostelería",  en: "Trade" },
    { href: "blog.html",        es: "Blog",        en: "Blog" },
    { href: "visitanos.html",   es: "Visítanos",   en: "Visit us" },
    { href: "domicilio.html",   es: "Domicilio",   en: "Delivery" }
  ];

  /* Ambient shapes from the source component, recoloured Helardy:
     lilac / violet / magenta tints on deep purple. */
  var SHAPES = [
    '<circle class="shape-element" cx="80" cy="120" r="40" fill="rgba(212,179,232,.20)"/><circle class="shape-element" cx="300" cy="80" r="60" fill="rgba(150,90,200,.18)"/><circle class="shape-element" cx="200" cy="300" r="80" fill="rgba(212,80,150,.14)"/><circle class="shape-element" cx="350" cy="280" r="30" fill="rgba(212,179,232,.20)"/>',
    '<path class="shape-element" d="M0 200 Q100 100, 200 200 T 400 200" stroke="rgba(212,179,232,.22)" stroke-width="60" fill="none"/><path class="shape-element" d="M0 280 Q100 180, 200 280 T 400 280" stroke="rgba(150,90,200,.18)" stroke-width="40" fill="none"/>',
    '<circle class="shape-element" cx="50" cy="50" r="8" fill="rgba(212,179,232,.35)"/><circle class="shape-element" cx="150" cy="50" r="8" fill="rgba(150,90,200,.35)"/><circle class="shape-element" cx="250" cy="50" r="8" fill="rgba(212,80,150,.35)"/><circle class="shape-element" cx="350" cy="50" r="8" fill="rgba(212,179,232,.35)"/><circle class="shape-element" cx="100" cy="150" r="12" fill="rgba(150,90,200,.30)"/><circle class="shape-element" cx="200" cy="150" r="12" fill="rgba(212,80,150,.30)"/><circle class="shape-element" cx="300" cy="150" r="12" fill="rgba(212,179,232,.30)"/><circle class="shape-element" cx="50" cy="250" r="10" fill="rgba(212,80,150,.35)"/><circle class="shape-element" cx="150" cy="250" r="10" fill="rgba(212,179,232,.35)"/><circle class="shape-element" cx="250" cy="250" r="10" fill="rgba(150,90,200,.35)"/><circle class="shape-element" cx="350" cy="250" r="10" fill="rgba(212,80,150,.35)"/>',
    '<path class="shape-element" d="M100 100 Q150 50, 200 100 Q250 150, 200 200 Q150 250, 100 200 Q50 150, 100 100" fill="rgba(212,179,232,.16)"/><path class="shape-element" d="M250 200 Q300 150, 350 200 Q400 250, 350 300 Q400 250, 350 300 Q300 350, 250 300 Q200 250, 250 200" fill="rgba(212,80,150,.14)"/>',
    '<line class="shape-element" x1="0" y1="100" x2="300" y2="400" stroke="rgba(212,179,232,.18)" stroke-width="30"/><line class="shape-element" x1="100" y1="0" x2="400" y2="300" stroke="rgba(150,90,200,.16)" stroke-width="25"/><line class="shape-element" x1="200" y1="0" x2="400" y2="200" stroke="rgba(212,80,150,.14)" stroke-width="20"/>',
    '<circle class="shape-element" cx="200" cy="200" r="150" fill="none" stroke="rgba(212,179,232,.20)" stroke-width="34"/><circle class="shape-element" cx="200" cy="200" r="92" fill="none" stroke="rgba(212,80,150,.16)" stroke-width="26"/><circle class="shape-element" cx="200" cy="200" r="40" fill="rgba(212,179,232,.22)"/>',
    '<path class="shape-element" d="M60 340 Q200 60, 340 340" stroke="rgba(212,179,232,.22)" stroke-width="42" fill="none"/><path class="shape-element" d="M120 340 Q200 150, 280 340" stroke="rgba(150,90,200,.20)" stroke-width="30" fill="none"/><circle class="shape-element" cx="200" cy="120" r="26" fill="rgba(212,80,150,.30)"/>',
    '<path class="shape-element" d="M200 60 L340 320 L60 320 Z" fill="none" stroke="rgba(212,179,232,.18)" stroke-width="30"/><circle class="shape-element" cx="200" cy="240" r="46" fill="rgba(212,80,150,.16)"/>'
  ];

  var lang = "es";
  try {
    lang = (window.helardyLang && window.helardyLang()) ||
      window.localStorage.getItem("helardy-lang") ||
      document.documentElement.lang || "es";
  } catch (e) { lang = document.documentElement.lang || "es"; }
  if (lang !== "en") lang = "es";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = (window.location.pathname.split("/").pop() || "index.html");

  /* --- button (source: .nav-close-btn, text swap + plus icon) --- */
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "menu-btn";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "menu-overlay");
  btn.setAttribute("data-no-i18n", "");
  btn.innerHTML =
    '<span class="menu-btn-text" aria-hidden="true">' +
    '<span data-menu-label="open"></span>' +
    '<span data-menu-label="close"></span></span>' +
    '<svg class="menu-btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M7.33333 16L7.33333 0L8.66667 0L8.66667 16L7.33333 16Z" fill="currentColor"/>' +
    '<path d="M16 8.66667L0 8.66667L0 7.33333L16 7.33333L16 8.66667Z" fill="currentColor"/></svg>';
  navRight.appendChild(btn);

  /* --- overlay (source: .nav-overlay-wrapper > .overlay + .menu-content) --- */
  var items = LINKS.map(function (l, i) {
    var current = page === l.href ? ' aria-current="page"' : "";
    return '<li class="menu-item" data-shape="' + (i + 1) + '">' +
      '<a class="menu-link" href="' + prefix + l.href + '"' + current + '>' +
      '<span class="menu-num" aria-hidden="true">0' + (i + 1) + '</span>' +
      '<span data-menu-link="' + i + '"></span></a></li>';
  }).join("");

  var shapes = SHAPES.map(function (s, i) {
    return '<svg class="menu-shape menu-shape-' + (i + 1) +
      '" viewBox="0 0 400 400" fill="none" aria-hidden="true">' + s + "</svg>";
  }).join("");

  var overlay = document.createElement("div");
  overlay.className = "menu-overlay";
  overlay.id = "menu-overlay";
  overlay.setAttribute("data-nav", "closed");
  overlay.setAttribute("data-no-i18n", "");
  overlay.innerHTML =
    '<div class="menu-dim"></div>' +
    '<div class="menu-layer menu-layer--1" aria-hidden="true"></div>' +
    '<div class="menu-layer menu-layer--2" aria-hidden="true"></div>' +
    '<nav class="menu-layer menu-layer--3" aria-label="Menú">' +
      '<div class="menu-sheet">' +
        '<div class="menu-stripes" aria-hidden="true"></div>' +
        '<div class="menu-shapes" aria-hidden="true">' + shapes + "</div>" +
        '<ul class="menu-list">' + items + "</ul>" +
        '<a class="menu-book" data-menu-fade="1" href="' + prefix + 'reservar.html">' +
          '<span class="label" data-menu-book></span>' +
          '<span class="stub" aria-hidden="true">→</span></a>' +
        '<div class="menu-foot">' +
          '<span data-menu-fade="2">Conde de Peñalver 29 · Salamanca · Madrid</span>' +
          '<span data-menu-fade="3"><a href="tel:+34650629771">+34 650 62 97 71</a>' +
            ' · <a href="https://instagram.com/helardy_maisonbrunch" target="_blank" rel="noopener">@helardy_maisonbrunch</a></span>' +
          '<span class="menu-rating" data-menu-fade="4" data-menu-rating></span>' +
          '<span data-menu-fade="5"><span class="lang-switch" role="group" aria-label="Idioma / Language">' +
            '<button type="button" data-menu-lang="es">ES</button>' +
            '<button type="button" data-menu-lang="en">EN</button></span></span>' +
        "</div>" +
        '<div class="menu-scallop" aria-hidden="true"></div>' +
      "</div>" +
    "</nav>";
  document.body.appendChild(overlay);

  var dim = overlay.querySelector(".menu-dim");
  var linkEls = Array.prototype.slice.call(overlay.querySelectorAll(".menu-link"));
  var shapeEls = Array.prototype.slice.call(overlay.querySelectorAll(".menu-shape"));

  function renderLabels() {
    btn.querySelector('[data-menu-label="open"]').textContent =
      lang === "en" ? "Menu" : "Menú";
    btn.querySelector('[data-menu-label="close"]').textContent =
      lang === "en" ? "Close" : "Cerrar";
    btn.setAttribute("aria-label", lang === "en" ? "Menu" : "Menú");
    LINKS.forEach(function (l, i) {
      overlay.querySelector('[data-menu-link="' + i + '"]').textContent = l[lang];
    });
    overlay.querySelector("[data-menu-book]").textContent =
      lang === "en" ? "Book a table" : "Reservar mesa";
    overlay.querySelector("[data-menu-rating]").textContent =
      lang === "en" ? "4.8 ★ · 808 reviews" : "4,8 ★ · 808 reseñas";
    Array.prototype.forEach.call(
      overlay.querySelectorAll("[data-menu-lang]"), function (b) {
        var on = b.getAttribute("data-menu-lang") === lang;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
  }
  renderLabels();

  document.addEventListener("helardy:lang", function (e) {
    lang = e.detail && e.detail.lang === "en" ? "en" : "es";
    renderLabels();
  });
  Array.prototype.forEach.call(
    overlay.querySelectorAll("[data-menu-lang]"), function (b) {
      b.addEventListener("click", function () {
        var next = b.getAttribute("data-menu-lang");
        if (window.helardySetLang) window.helardySetLang(next);
        else { lang = next; renderLabels(); }
      });
    });

  /* --- open / close (source: isMenuOpen effect + Escape) --- */
  var open = false;
  var closeTimer = null;

  function setOpen(next) {
    if (next === open) return;
    open = next;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    overlay.setAttribute("data-nav", open ? "open" : "closed");
    document.body.classList.toggle("menu-open", open);
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    if (open) {
      overlay.classList.remove("is-closing");
      /* force reflow so layers transition from xPercent 101 */
      void overlay.offsetWidth;
      overlay.classList.add("is-open");
      if (linkEls[0]) linkEls[0].focus({ preventScroll: true });
    } else {
      overlay.classList.remove("is-open");
      overlay.classList.add("is-closing");
      closeTimer = setTimeout(function () {
        overlay.classList.remove("is-closing");
      }, reduced ? 0 : 720);
      btn.focus({ preventScroll: true });
    }
  }

  btn.addEventListener("click", function () { setOpen(!open); });
  dim.addEventListener("click", function () { setOpen(false); });
  linkEls.concat([overlay.querySelector(".menu-book")]).forEach(function (a) {
    a.addEventListener("click", function () { setOpen(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open) setOpen(false);
    if (e.key === "Tab" && open) {
      /* focus trap-lite: cycle button + overlay focusables */
      var focusables = [btn].concat(Array.prototype.slice.call(
        overlay.querySelectorAll("a[href], button")));
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });
  /* resizing past mobile with menu open: reset clean */
  window.matchMedia("(max-width: 860px)").addEventListener("change", function (e) {
    if (!e.matches && open) setOpen(false);
  });

  /* --- ambient shapes per item (source: shape hover) --- */
  linkEls.forEach(function (link, i) {
    function activate() {
      shapeEls.forEach(function (s) { s.classList.remove("active"); });
      if (shapeEls[i]) shapeEls[i].classList.add("active");
    }
    link.addEventListener("mouseenter", activate);
    link.addEventListener("focus", activate);
    link.addEventListener("touchstart", activate, { passive: true });
  });
})();
