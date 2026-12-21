/* Helardy hosteleria (B2B): catalogue page viewer + WhatsApp
   enquiry form. Viewer pages live in assets/catalogues/
   (b2b-01..12.jpg, ice-1..8.jpg, pastry-1..8.jpg); tab data
   attributes in hosteleria.html carry count/pattern/padding.
   Form validation errors and the WhatsApp message follow the
   page language (window.helardyLang from i18n.js); static labels
   translate through i18n-pages.js like the rest of the page. */
(function () {
  "use strict";

  var WA_NUMBER = "34650629771";

  function lang() {
    return (window.helardyLang && window.helardyLang()) || "es";
  }

  /* ---------- catalogue viewer ---------- */
  var viewer = document.querySelector("[data-viewer]");
  if (viewer) {
    var tabs = Array.prototype.slice.call(
      viewer.querySelectorAll(".cat-tab"));
    var main = viewer.querySelector("#cat-main");
    var counter = viewer.querySelector("[data-cat-counter]");
    var thumbsBox = viewer.querySelector("[data-cat-thumbs]");
    var prevBtn = viewer.querySelector("[data-cat-prev]");
    var nextBtn = viewer.querySelector("[data-cat-next]");
    var current = { tab: tabs[0], page: 1, count: 0, pattern: "", pad: 2 };

    var ALT = {
      es: { b2b: "Catálogo de gelato B2B", ice: "Catálogo de gelato completo",
            pastry: "Catálogo de pastelería", page: "página" },
      en: { b2b: "B2B gelato catalogue", ice: "Full gelato catalogue",
            pastry: "Pastry catalogue", page: "page" }
    };

    function srcFor(page) {
      var n = String(page);
      while (n.length < current.pad) n = "0" + n;
      return current.pattern.replace("{n}", n);
    }

    function show(page) {
      current.page = Math.min(current.count, Math.max(1, page));
      main.classList.remove("is-missing");
      main.src = srcFor(current.page);
      var a = ALT[lang()] || ALT.es;
      main.alt = (a[current.tab.getAttribute("data-cat")] || a.b2b) +
        ", " + a.page + " " + current.page;
      counter.textContent = current.page + " / " + current.count;
      prevBtn.disabled = current.page <= 1;
      nextBtn.disabled = current.page >= current.count;
      Array.prototype.forEach.call(thumbsBox.children, function (t, i) {
        var active = i === current.page - 1;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-current", active ? "true" : "false");
      });
    }

    function buildThumbs() {
      thumbsBox.innerHTML = "";
      var pageWord = (ALT[lang()] || ALT.es).page;
      for (var i = 1; i <= current.count; i++) {
        (function (page) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "cat-thumb";
          b.setAttribute("aria-label",
            pageWord.charAt(0).toUpperCase() + pageWord.slice(1) +
            " " + page);
          var img = document.createElement("img");
          img.src = srcFor(page);
          img.alt = "";
          img.loading = "lazy";
          img.decoding = "async";
          img.addEventListener("error", function () {
            b.classList.add("is-missing");
          });
          var num = document.createElement("span");
          num.className = "cat-thumb-num";
          num.textContent = page;
          b.appendChild(img);
          b.appendChild(num);
          b.addEventListener("click", function () { show(page); });
          thumbsBox.appendChild(b);
        })(i);
      }
    }

    function selectTab(tab, page) {
      current.tab = tab;
      current.count = parseInt(tab.getAttribute("data-count"), 10) || 1;
      current.pattern = tab.getAttribute("data-pattern") || "";
      current.pad = parseInt(tab.getAttribute("data-pad"), 10) || 1;
      tabs.forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      buildThumbs();
      show(page || 1);
    }

    main.addEventListener("error", function () {
      main.classList.add("is-missing");
    });
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { selectTab(tab); });
    });
    document.querySelectorAll("[data-cat-target]").forEach(function (card) {
      card.addEventListener("click", function () {
        var key = card.getAttribute("data-cat-target");
        var tab = tabs.filter(function (t) {
          return t.getAttribute("data-cat") === key;
        })[0];
        if (tab) selectTab(tab);
        viewer.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    prevBtn.addEventListener("click", function () {
      show(current.page - 1);
    });
    nextBtn.addEventListener("click", function () {
      show(current.page + 1);
    });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(current.page - 1);
      if (e.key === "ArrowRight") show(current.page + 1);
    });
    document.addEventListener("helardy:lang", function () {
      buildThumbs();
      show(current.page);
    });
    if (tabs.length) selectTab(tabs[0]);
  }

  /* ---------- WhatsApp enquiry form ---------- */
  var form = document.getElementById("b2b-form");
  if (!form) return;
  var thanks = document.getElementById("b2b-thanks");
  var thanksLink = document.getElementById("b2b-thanks-link");

  var ERRORS = {
    es: {
      nombre: "Dinos tu nombre.",
      negocio: "Dinos el nombre de tu negocio.",
      telefono: "Déjanos un teléfono válido.",
      tipo: "Elige tu tipo de local."
    },
    en: {
      nombre: "Tell us your name.",
      negocio: "Tell us the name of your business.",
      telefono: "Leave us a valid phone number.",
      tipo: "Pick your type of place."
    }
  };
  var FIELDS = ["nombre", "negocio", "telefono", "tipo"];

  function field(name) { return form.elements[name]; }
  function errorEl(name) { return document.getElementById("e-" + name); }

  function valid(name) {
    var v = field(name).value.trim();
    if (name === "telefono") {
      var digits = v.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15;
    }
    return v.length > 0;
  }

  function paintError(name) {
    var ok = valid(name);
    var el = errorEl(name);
    if (el) {
      el.textContent = (ERRORS[lang()] || ERRORS.es)[name];
      el.hidden = ok;
    }
    field(name).setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }

  FIELDS.forEach(function (name) {
    field(name).addEventListener("input", function () {
      if (!errorEl(name).hidden) paintError(name);
    });
    field(name).addEventListener("change", function () {
      if (!errorEl(name).hidden) paintError(name);
    });
  });
  document.addEventListener("helardy:lang", function () {
    FIELDS.forEach(function (name) {
      if (!errorEl(name).hidden) paintError(name);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    FIELDS.forEach(function (name) {
      if (!paintError(name) && !firstBad) firstBad = field(name);
    });
    if (firstBad) { firstBad.focus(); return; }

    var tipo = field("tipo");
    var tipoText = tipo.options[tipo.selectedIndex].textContent.trim();
    var mensaje = field("mensaje").value.trim();
    var lines;
    if (lang() === "en") {
      lines = [
        "Hi Helardy, I want the trade catalogues.",
        "Name: " + field("nombre").value.trim(),
        "Business: " + field("negocio").value.trim(),
        "Phone: " + field("telefono").value.trim(),
        "Type of place: " + tipoText
      ];
      if (mensaje) lines.push("Message: " + mensaje);
    } else {
      lines = [
        "Hola Helardy, quiero los catálogos de hostelería.",
        "Nombre: " + field("nombre").value.trim(),
        "Negocio: " + field("negocio").value.trim(),
        "Teléfono: " + field("telefono").value.trim(),
        "Tipo de local: " + tipoText
      ];
      if (mensaje) lines.push("Mensaje: " + mensaje);
    }
    var url = "https://wa.me/" + WA_NUMBER + "?text=" +
      encodeURIComponent(lines.join("\n"));
    if (thanksLink) thanksLink.href = url;
    window.open(url, "_blank", "noopener");
    form.hidden = true;
    if (thanks) {
      thanks.hidden = false;
      var h = thanks.querySelector("h3");
      if (h) h.focus();
    }
  });
})();
