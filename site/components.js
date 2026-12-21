/* Helardy components — template code imported and ported, not imitated.
   React wrappers and Framer property controls stripped. Formulas,
   constants and interaction behaviour kept from source. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ported from Brewora SolidNav.tsx
     check = () => setPast(window.scrollY > window.innerHeight * 0.85)
     Variant swap becomes an .is-solid class on the header. */
  function solidNav() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var check = function () {
      header.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.85);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
  }

  /* ported from Ganache RollingLine.tsx
     SPEED = [1, 0.72, 0.5], OFF = [0.02, 0.36, 0.68], size = 76.
     k = clamp((vh - rect.top) / (vh + rect.height))
     x = min(1, OFF[i] + k * SPEED[i]) * (clientWidth - size)
     rotate = (x / (PI * size)) * 360. Still for reduced motion. */
  function rollingLine() {
    var SPEED = [1, 0.72, 0.5], OFF = [0.02, 0.36, 0.68], size = 76;
    document.querySelectorAll(".gn-rollingline").forEach(function (b) {
      if (reduced.matches) return;
      var raf = 0;
      var els = Array.from(b.querySelectorAll(".ob"));
      var update = function () {
        raf = 0;
        var r = b.getBoundingClientRect(), vh = window.innerHeight;
        var k = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        var W = b.clientWidth - size;
        els.forEach(function (el, i) {
          var x = Math.min(1, OFF[i] + k * SPEED[i]) * W;
          el.style.transform = "translate3d(" + x + "px,0,0) rotate(" + ((x / (Math.PI * size)) * 360) + "deg)";
        });
      };
      var on = function () { if (!raf) raf = requestAnimationFrame(update); };
      update();
      window.addEventListener("scroll", on, { passive: true });
      window.addEventListener("resize", on);
    });
  }

  /* ported from Ganache CountUp.tsx
     IntersectionObserver threshold 0.4, duration 1.6s, quartic
     ease-out k = 1 - (1-p)^4, final number shown straight away for
     reduced motion and before scripts load. Separator formatting kept;
     decimal point rendered as Spanish comma. */
  function countUp() {
    document.querySelectorAll(".gn-countup").forEach(function (el) {
      var value = parseFloat(el.getAttribute("data-value"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      var duration = parseFloat(el.getAttribute("data-duration") || "1.6");
      var separator = el.getAttribute("data-separator") !== "0";
      var shown = el.querySelector(".shown");
      var fmt = function (n) {
        var s = n.toFixed(decimals);
        if (!separator) return s.replace(".", ",");
        var parts = s.split(".");
        return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (parts[1] ? "," + parts[1] : "");
      };
      var render = function (n) {
        shown.innerHTML = "";
        shown.appendChild(document.createTextNode(prefix + fmt(n)));
        if (suffix) {
          var sp = document.createElement("span");
          sp.className = "suffix";
          sp.textContent = suffix;
          shown.appendChild(sp);
        }
      };
      render(value);
      if (reduced.matches) return;
      var raf = 0, done = false;
      var io = new IntersectionObserver(function (entries) {
        var e = entries[0];
        if (!e.isIntersecting || done) return;
        done = true; io.disconnect();
        var t0 = performance.now(), D = Math.max(0.2, duration) * 1000;
        var step = function (t) {
          var p = Math.min(1, (t - t0) / D);
          var k = 1 - Math.pow(1 - p, 4);
          render(value * k);
          if (p < 1) raf = requestAnimationFrame(step);
        };
        render(0);
        raf = requestAnimationFrame(step);
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  /* ported from Ganache WavyCard.tsx
     path(W, H, s, c) copied formula-for-formula: scallop arcs along
     each edge, quadratic corners. scallop 44, corner 40 defaults.
     ResizeObserver redraw kept. */
  function wavyPath(W, H, s, c) {
    var r = s / 2, x0 = r, y0 = r, x1 = W - r, y1 = H - r;
    if (x1 - x0 < s * 2 || y1 - y0 < s * 2) return "M0 0H" + W + "V" + H + "H0Z";
    var edge = function (len) {
      var n = Math.max(1, Math.round((len - 2 * c) / s));
      return { n: n, seg: (len - 2 * c) / n };
    };
    var h = edge(x1 - x0), v = edge(y1 - y0);
    var d = "M" + (x0 + c) + " " + y0;
    for (var i = 0; i < h.n; i++) d += " a" + (h.seg / 2) + " " + r + " 0 0 1 " + h.seg + " 0";
    d += " Q" + x1 + " " + y0 + " " + x1 + " " + (y0 + c);
    for (i = 0; i < v.n; i++) d += " a" + r + " " + (v.seg / 2) + " 0 0 1 0 " + v.seg;
    d += " Q" + x1 + " " + y1 + " " + (x1 - c) + " " + y1;
    for (i = 0; i < h.n; i++) d += " a" + (h.seg / 2) + " " + r + " 0 0 1 " + (-h.seg) + " 0";
    d += " Q" + x0 + " " + y1 + " " + x0 + " " + (y1 - c);
    for (i = 0; i < v.n; i++) d += " a" + r + " " + (v.seg / 2) + " 0 0 1 0 " + (-v.seg);
    d += " Q" + x0 + " " + y0 + " " + (x0 + c) + " " + y0 + "Z";
    return d;
  }
  function wavyCard() {
    document.querySelectorAll(".gn-wavycard").forEach(function (el) {
      var svg = el.querySelector("svg");
      var path = el.querySelector("path");
      var scallop = Math.max(12, parseFloat(el.getAttribute("data-scallop") || "44"));
      var corner = Math.max(0, parseFloat(el.getAttribute("data-corner") || "40"));
      var draw = function (w, h) {
        svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        path.setAttribute("d", wavyPath(w, h, scallop, corner));
      };
      draw(600, 400);
      if ("ResizeObserver" in window) {
        var ro = new ResizeObserver(function (entries) {
          var rect = entries[0].contentRect;
          draw(Math.round(rect.width), Math.round(rect.height));
        });
        ro.observe(el);
      }
    });
  }

  /* ported from Ganache PeekPhoto.tsx
     Modes still/out/in, IntersectionObserver threshold 0.4, replay
     pops back out when it leaves view. Reduced motion shows in place. */
  function peekPhoto() {
    document.querySelectorAll(".gn-peekphoto").forEach(function (el) {
      if (reduced.matches) { el.setAttribute("data-m", "still"); return; }
      var replay = el.getAttribute("data-replay") !== "0";
      el.setAttribute("data-m", "out");
      var io = new IntersectionObserver(function (entries) {
        var e = entries[0];
        if (e.isIntersecting) el.setAttribute("data-m", "in");
        else if (replay) el.setAttribute("data-m", "out");
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  /* FAQ item toggle (Ganache/Brewora canvas FAQ Item behaviour). */
  function faq() {
    document.querySelectorAll(".faq-item button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        var open = item.getAttribute("data-open") === "1";
        item.setAttribute("data-open", open ? "0" : "1");
        btn.setAttribute("aria-expanded", open ? "false" : "true");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    solidNav();
    rollingLine();
    countUp();
    wavyCard();
    peekPhoto();
    faq();
  });
})();
