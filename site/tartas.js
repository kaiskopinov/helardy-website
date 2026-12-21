/* Helardy cakes page logic.
   Builder ported from Ganache CakeBuilder.tsx. Book ported from
   Ganache CakeBook.tsx. React/Framer wrappers stripped; step
   structure, defaults, ticket, date rule, validation and
   scroll-to-enquiry behaviour kept. Brand, copy and terms swapped.

   Helardy terms: cakes 35-60 EUR, lead time 2-3 days, delivery
   6,90 EUR free from 60 EUR, pickup free. Price structure per
   size/flavour/finish is NOT confirmed, so the estimate stays a
   range and no surcharges print. Final price confirms by WhatsApp. */
(function () {
  "use strict";

  /* ---------- shared helpers, ported from CakeBuilder.tsx ----------
     slugify/iso/nice kept; nice locale en-GB -> es-ES. */
  var slugify = function (s) {
    var t = s;
    try { t = decodeURIComponent(s); } catch (e) {}
    return t.toLowerCase().replace(/&/g, " ").replace(/\band\b/g, " ")
      .replace(/[^a-z0-9]+/g, "");
  };
  var iso = function (d) {
    return d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  };
  var nice = function (s) {
    if (!s) return "";
    var d = new Date(s + "T12:00:00");
    return d.toLocaleDateString("es-ES",
      { weekday: "short", day: "numeric", month: "short" });
  };
  /* money(): CakeBuilder.tsx formatted currency + 2 decimals when
     fractional. Helardy: Spanish comma, euro after. */
  var money = function (n) {
    return n.toFixed(2).replace(".", ",") + " €";
  };

  /* ---------- builder data ----------
     CakeBuilder.tsx read sizes/flavours from CMS with FB_* fallback.
     Here data is Helardy: flavours are real cakes from the carta,
     finishes are real collection styles. extra stays 0 everywhere:
     surcharges unconfirmed, never invented. */
  var PRICE_LOW = 35, PRICE_HIGH = 60;
  var DELIVERY_FEE = 6.90, FREE_FROM = 60, NOTICE_DAYS = 2;
  var SIZES = [
    { name: "Pequeña", note: "Para capricho o pareja" },
    { name: "Mediana", note: "La de celebración" },
    { name: "Grande", note: "Para mesa dulce" },
    { name: "Dos pisos", note: "Bodas y grandes días" }
  ];
  var FLAVOURS = [
    "Cipriani", "Chocolate", "Miel", "Fraisier",
    "Chocolate y frambuesa", "Pistacho y frambuesa",
    "Vegana de aguacate y frutos rojos", "Tartaleta de limón",
    "Tarta de queso", "Tropical"
  ];
  var FINISHES = [
    "Clásica", "Vintage", "Flores naturales", "Rayas",
    "Detalles en oro y rosas", "Macarons", "Confeti",
    "Con tu logo"
  ];

  /* ---------- pure estimate/date logic (node-testable) ----------
     CakeBuilder.tsx: total = size.price + extras + deliveryFee;
     minDate = today + size.notice; tooSoon = date < minDate.
     Helardy: range total, notice fixed at NOTICE_DAYS (2 of the
     2-3 day lead), delivery free once final total reaches 60. */
  function estimate(deliver) {
    var low = PRICE_LOW, high = PRICE_HIGH;
    if (deliver) { low += DELIVERY_FEE; high += DELIVERY_FEE; }
    return { low: low, high: high };
  }
  function estimateLabel(deliver) {
    var e = estimate(deliver);
    return money(e.low).replace(",00", "").replace(" €", "") + "–" +
      money(e.high).replace(",00", "");
  }
  function minDateISO(today) {
    var d = today ? new Date(today.getTime()) : new Date();
    d.setDate(d.getDate() + NOTICE_DAYS);
    return iso(d);
  }
  function isTooSoon(date, today) {
    return !!date && date < minDateISO(today);
  }
  function whatsappURL(text) {
    return "https://wa.me/34650629771?text=" + encodeURIComponent(text);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      slugify: slugify, iso: iso, nice: nice, money: money,
      estimate: estimate, estimateLabel: estimateLabel,
      minDateISO: minDateISO, isTooSoon: isTooSoon,
      whatsappURL: whatsappURL,
      PRICE_LOW: PRICE_LOW, PRICE_HIGH: PRICE_HIGH,
      DELIVERY_FEE: DELIVERY_FEE, FREE_FROM: FREE_FROM,
      NOTICE_DAYS: NOTICE_DAYS
    };
  }
  if (typeof document === "undefined") return;

  /* ============================================================
     BUILDER — ported from Ganache CakeBuilder.tsx
     State mirrors useState defaults: size index 1 pre-selected,
     flavour/finish selections pre-selected, deliver=false,
     warn=false, sent="". Steps numbered 01-06 per Helardy brief:
     tamaño, sabor, acabado, fecha, recogida/entrega, mensaje.
     ============================================================ */
  var root = document.getElementById("cake-builder");
  if (root) {
    var state = {
      size: 1, flavour: 2, finish: 0,
      date: "", deliver: false, message: "",
      warn: false, sent: ""
    };
    var minDate = minDateISO();

    function chosenSize() { return SIZES[Math.min(state.size, SIZES.length - 1)]; }
    function tooSoon() { return isTooSoon(state.date); }

    /* summary(): CakeBuilder.tsx joined size/flavour lines.
       Helardy adds date, delivery and message for WhatsApp. */
    function summary() {
      return [
        "Tamaño: " + chosenSize().name,
        "Sabor: " + FLAVOURS[state.flavour],
        "Acabado: " + FINISHES[state.finish],
        state.date ? "Fecha: " + nice(state.date) + " (" + state.date + ")" : "",
        state.deliver
          ? "Entrega en Madrid: " + money(DELIVERY_FEE) +
            " (gratis desde " + FREE_FROM + " €)"
          : "Recogida en tienda: Gratis",
        state.message ? "Mensaje en la tarta: " + state.message : "",
        "Estimación: " + estimateLabel(state.deliver) +
          " (precio final por confirmar)"
      ].filter(Boolean).join("\n");
    }

    function esc(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function chips(items, selected, attr) {
      return items.map(function (name, i) {
        return '<button type="button" class="chip" data-' + attr + '="' + i +
          '" aria-pressed="' + (selected === i) + '">' + esc(name) + "</button>";
      }).join("");
    }

    function render() {
      var S = chosenSize();
      var dateHint;
      if (state.warn && !state.date) {
        dateHint = "Elige el día que necesitas tu tarta.";
      } else if (tooSoon()) {
        dateHint = "Demasiado pronto. La fecha más temprana es " +
          nice(minDate) + " (2–3 días de antelación).";
      } else {
        dateHint = 'Fecha más temprana: <b>' + nice(minDate) +
          "</b> (2–3 días de antelación). Bodas y comuniones, algo más.";
      }
      var ticketNo = String(1000 + (state.size + 1) * 37 + state.flavour * 11).slice(-4);

      root.innerHTML =
        '<div class="g"><div class="steps">' +

        /* 01 tamaño — CakeBuilder.tsx size cards */
        '<fieldset><legend><span class="n">01</span><span class="h">Tamaño</span>' +
        '<span class="r">Tartas enteras 35–60 €</span></legend>' +
        '<div class="cards">' +
        SIZES.map(function (s, i) {
          return '<button type="button" class="card" data-size="' + i +
            '" aria-pressed="' + (state.size === i) + '">' +
            '<span class="nm">' + esc(s.name) + "</span>" +
            '<span class="nt">' + esc(s.note) + "</span>" +
            '<span class="sv">2–3 días de antelación</span></button>';
        }).join("") +
        "</div></fieldset>" +

        /* 02 sabor — CakeBuilder.tsx flavour chips */
        '<fieldset><legend><span class="n">02</span><span class="h">Sabor</span></legend>' +
        '<div class="chips">' + chips(FLAVOURS, state.flavour, "flavour") + "</div></fieldset>" +

        /* 03 acabado — CakeBuilder.tsx finish chips */
        '<fieldset><legend><span class="n">03</span><span class="h">Acabado</span></legend>' +
        '<div class="chips">' + chips(FINISHES, state.finish, "finish") + "</div></fieldset>" +

        /* 04 fecha — CakeBuilder.tsx date step, min + hint + warn */
        '<fieldset><legend><span class="n">04</span><span class="h">Fecha</span></legend>' +
        '<input id="gn-cb-date" type="date" aria-label="Fecha: el día que necesitas tu tarta" min="' +
        minDate + '" value="' + state.date + '" aria-invalid="' +
        (state.warn && (!state.date || tooSoon())) + '" aria-describedby="gn-cb-dh">' +
        '<p id="gn-cb-dh" class="hint' +
        (state.warn && (!state.date || tooSoon()) ? " warn" : "") + '">' +
        dateHint + "</p></fieldset>" +

        /* 05 recogida/entrega — CakeBuilder.tsx segmented control */
        '<fieldset><legend><span class="n">05</span><span class="h">Recogida o entrega</span></legend>' +
        '<div class="seg" role="group">' +
        '<button type="button" data-deliver="0" aria-pressed="' + (!state.deliver) +
        '">Recogida en tienda · Gratis</button>' +
        '<button type="button" data-deliver="1" aria-pressed="' + state.deliver +
        '">Entrega en Madrid · +' + money(DELIVERY_FEE) + "</button>" +
        '</div><p class="hint">Entrega gratis desde ' + FREE_FROM +
        " € de pedido final.</p></fieldset>" +

        /* 06 mensaje — Helardy step, travels in the enquiry */
        '<fieldset style="border-bottom:0;padding-bottom:0">' +
        '<legend><span class="n">06</span><span class="h">Mensaje</span>' +
        '<span class="r">Opcional</span></legend>' +
        '<textarea id="gn-cb-msg" rows="2" maxlength="80" ' +
        'aria-label="Mensaje en la tarta" placeholder="Feliz cumpleaños, Ana">' +
        esc(state.message) + "</textarea></fieldset>" +

        "</div>" +

        /* sticky receipt ticket — CakeBuilder.tsx aside.tk */
        '<aside class="tk" aria-live="polite" aria-label="Tu tarta">' +
        '<div class="hd"><span>Tu tarta</span><span>Nº ' + ticketNo + "</span></div>" +
        '<div class="rw"><span>Tamaño</span><span>' + esc(S.name) + "</span></div>" +
        '<div class="rw"><span>Sabor</span><span>' + esc(FLAVOURS[state.flavour]) + "</span></div>" +
        '<div class="rw"><span>Acabado</span><span>' + esc(FINISHES[state.finish]) + "</span></div>" +
        '<div class="rw"><span>Fecha</span><span>' +
        (state.date ? nice(state.date) : "Sin elegir") + "</span></div>" +
        '<div class="rw"><span>' + (state.deliver ? "Entrega" : "Recogida") +
        "</span><span>" + (state.deliver ? "+" + money(DELIVERY_FEE) : "Gratis") +
        "</span></div>" +
        '<div class="tot"><span>Estimación</span><b>' +
        estimateLabel(state.deliver) + "</b></div>" +
        '<p class="nt">Rango de tartas enteras de la carta. ' +
        "El precio final se confirma por WhatsApp.</p>" +
        '<button type="button" class="go" id="gn-cb-send">Enviar esta consulta' +
        '<span aria-hidden="true">→</span></button>' +
        (state.sent ? '<p class="ok" role="status">' + esc(state.sent) + "</p>" : "") +
        "</aside></div>";

      bind();
    }

    /* send() — ported from CakeBuilder.tsx: validate date, warn and
       focus it when missing/too soon; otherwise copy values into the
       enquiry form fields by name, dispatch input/change, scroll to
       the form (smooth unless reduced motion) and focus first text
       input after 700ms. Helardy adds the WhatsApp prefilled link. */
    function send() {
      if (!state.date || tooSoon()) {
        state.warn = true;
        render();
        var d = document.getElementById("gn-cb-date");
        if (d) d.focus();
        return;
      }
      state.warn = false;
      var vals = {
        "Fecha": state.date,
        "Tu tarta": summary(),
        "Estimación": estimateLabel(state.deliver),
        "Recogida o entrega": state.deliver
          ? "Entrega en Madrid · " + money(DELIVERY_FEE)
          : "Recogida en tienda · Gratis"
      };
      var form = document.getElementById("order-form");
      var scope = form || document;
      var filled = 0;
      Object.keys(vals).forEach(function (name) {
        var el = scope.querySelector('[name="' + name + '"]');
        if (!el) return;
        el.value = vals[name];
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        filled++;
      });
      var nameEl = scope.querySelector('[name="Nombre"]');
      var who = nameEl && nameEl.value ? " Soy " + nameEl.value + "." : "";
      var wa = document.getElementById("whatsapp-go");
      if (wa) {
        wa.href = whatsappURL(
          "Hola Helardy, quiero encargar una tarta." + who + "\n" + summary());
      }
      state.sent = filled
        ? "Consulta lista abajo. Solo añade tu nombre y envía por WhatsApp."
        : "";
      render();
      var target = form || document.querySelector("form");
      if (target) {
        target.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto" : "smooth",
          block: "start"
        });
        setTimeout(function () {
          var first = target.querySelector('input[type="text"], input:not([type])');
          if (first) first.focus({ preventScroll: true });
        }, 700);
      }
    }

    function bind() {
      root.querySelectorAll("[data-size]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.size = Number(b.getAttribute("data-size")); render();
        });
      });
      root.querySelectorAll("[data-flavour]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.flavour = Number(b.getAttribute("data-flavour")); render();
        });
      });
      root.querySelectorAll("[data-finish]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.finish = Number(b.getAttribute("data-finish")); render();
        });
      });
      root.querySelectorAll("[data-deliver]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.deliver = b.getAttribute("data-deliver") === "1"; render();
        });
      });
      var dateEl = document.getElementById("gn-cb-date");
      if (dateEl) dateEl.addEventListener("change", function () {
        state.date = dateEl.value; state.warn = false; render();
      });
      var msgEl = document.getElementById("gn-cb-msg");
      if (msgEl) msgEl.addEventListener("input", function () {
        /* no re-render while typing; ticket updates on next choice */
        state.message = msgEl.value;
      });
      var sendBtn = document.getElementById("gn-cb-send");
      if (sendBtn) sendBtn.addEventListener("click", send);
    }

    render();
  }

  /* ============================================================
     SIGNATURE BOOK — ported from Ganache CakeBook.tsx
     cur/turn state, go(dir) leaf turn with D=1150ms (400 reduced),
     wrap-around index maths, facts rows skip empty values,
     prev/next controls with counter. Autoplay and pause button
     removed: click-driven only, no forced auto-turn.
     Pages: real Helardy cakes, real photos, carta whole prices
     where published.
     ============================================================ */
  var book = document.getElementById("cake-book");
  if (book) {
    var PAGES = [
      { name: "Cipriani", summary: "La clásica de la casa, de la colección de tartas del obrador.",
        flavours: "Clásica de la casa", price: "", notice: "2–3 días",
        img: "https://helardymaisonbrunch.com/cdn/shop/files/HELARYIGJUNIO-21.jpg?width=1000",
        alt: "Tarta Cipriani" },
      { name: "Miel", summary: "Una buena tarta casera para acompañar el café. La más nombrada de las tartas en reseñas.",
        flavours: "Miel", price: "55", notice: "2–3 días",
        img: "https://helardymaisonbrunch.com/cdn/shop/files/HELARDYIGFEBRERO26-30Large.jpg?width=1000",
        alt: "Tarta de miel" },
      { name: "Pistacho y frambuesa", summary: "Creación única de la casa: pistacho con frambuesa, hecha a mano en el obrador.",
        flavours: "Pistacho · Frambuesa", price: "60", notice: "2–3 días",
        img: "https://helardymaisonbrunch.com/cdn/shop/files/HELARYIGJUNIO-12Large.jpg?width=1000",
        alt: "Tarta de pistacho y frambuesa" },
      { name: "Chocolate", summary: "El clásico de chocolate de la colección, porción o entera.",
        flavours: "Chocolate", price: "60", notice: "2–3 días",
        img: "https://helardymaisonbrunch.com/cdn/shop/files/HELARYIGJUNIO-16Large.jpg?width=1000",
        alt: "Tarta de chocolate" },
      { name: "Fraisier", summary: "La francesa de fresa, de la colección de tartas del obrador.",
        flavours: "Fresa", price: "", notice: "2–3 días",
        img: "https://helardymaisonbrunch.com/cdn/shop/files/HELARDYIGJULIO-37.jpg?width=1000",
        alt: "Tarta fraisier" },
      { name: "Vegana de aguacate", summary: "Aguacate y frutos rojos. La vegana de la casa, entera o por porción.",
        flavours: "Aguacate · Frutos rojos", price: "35", notice: "2–3 días",
        img: "https://helardymaisonbrunch.com/cdn/shop/files/HELARDYIG-27.jpg?width=1000",
        alt: "Tarta vegana de aguacate y frutos rojos" }
    ];
    var reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var D = reduce ? 400 : 1150;
    var n = PAGES.length, cur = 0, turn = "", timer = 0;

    function facts(pg) {
      return [["Sabor", pg.flavours], ["Antelación", pg.notice]]
        .filter(function (kv) { return (kv[1] || "").trim() !== ""; });
    }
    function details(pg, k) {
      var rows = facts(pg).length
        ? '<div class="rows">' + facts(pg).map(function (kv) {
            return "<div><span>" + kv[0] + "</span><em>" + kv[1] + "</em></div>";
          }).join("") + "</div>"
        : '<div class="rows none"></div>';
      var price = pg.price !== "" && Number(pg.price) !== 0
        ? "<small>entera</small>" + pg.price + " €"
        : "<small>entera</small>35–60 €";
      return '<div class="dt"><span class="no">Nº ' +
        String(k + 1).padStart(2, "0") + " · " + String(n).padStart(2, "0") +
        '</span><b class="nm">' + pg.name + '</b><p class="sm">' + pg.summary +
        "</p>" + rows +
        '<div class="ft"><div class="pr">' + price + "</div>" +
        '<a class="go" href="#constructor">Encargar esta<span aria-hidden="true">→</span></a></div></div>';
    }
    function photo(pg) {
      return '<img src="' + pg.img + '" alt="' + pg.alt + '" draggable="false" loading="lazy">';
    }

    function renderBook() {
      var P = PAGES[cur];
      var N = PAGES[(cur + 1) % n];
      var V = PAGES[(cur - 1 + n) % n];
      var showRight = turn === "next" ? N : P;
      var showLeft = turn === "prev" ? V : P;
      var leaf = "";
      if (turn === "next") {
        leaf = '<div class="lf r a1" aria-hidden="true">' + details(P, cur) +
          '<div class="sh"></div></div>' +
          '<div class="lf l a2" aria-hidden="true">' + photo(N) +
          '<div class="sh"></div></div>';
      } else if (turn === "prev") {
        leaf = '<div class="lf l a1" aria-hidden="true">' + photo(P) +
          '<div class="sh"></div></div>' +
          '<div class="lf r a2" aria-hidden="true">' + details(V, (cur - 1 + n) % n) +
          '<div class="sh"></div></div>';
      }
      book.innerHTML =
        '<div class="bk" role="group" aria-roledescription="carousel" aria-label="Libro de tartas">' +
        '<div class="stack" aria-hidden="true"></div>' +
        '<div class="half L">' + photo(showLeft) + "</div>" +
        '<div class="half R">' + details(showRight, turn === "next" ? (cur + 1) % n : cur) + "</div>" +
        leaf +
        '<div class="spine" aria-hidden="true"></div>' +
        '<div class="one' + (turn ? " fade" : "") + '"><div class="im">' +
        photo(P) + "</div>" + details(P, cur) + "</div></div>" +
        '<div class="sr" aria-live="polite">' + P.name + "</div>" +
        '<div class="ctl">' +
        '<button type="button" id="bk-prev" aria-label="Tarta anterior">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<span class="cnt" aria-hidden="true">' + String(cur + 1).padStart(2, "0") +
        " / " + String(n).padStart(2, "0") + "</span>" +
        '<button type="button" id="bk-next" aria-label="Tarta siguiente">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg></button>' +
        "</div>";
      document.getElementById("bk-prev").addEventListener("click", function () { go("prev"); });
      document.getElementById("bk-next").addEventListener("click", function () { go("next"); });
    }

    /* go(dir) — CakeBook.tsx: ignore while turning, set turn, after
       D swap current with wrap-around and clear turn. */
    function go(dir) {
      if (turn || n < 2) return;
      turn = dir;
      renderBook();
      clearTimeout(timer);
      timer = setTimeout(function () {
        cur = (cur + (dir === "next" ? 1 : -1) + n) % n;
        turn = "";
        renderBook();
      }, D);
    }

    renderBook();
  }
})();

/* ============================================================
   VARIETY LANE 2 additions. Builder and book above untouched.
   BakeClock + Journey ported from Ganache code, adapted honest.
   ============================================================ */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var CDN = "https://helardymaisonbrunch.com/cdn/shop/files/";

  /* ---------- LEAD-TIME CLOCK, ported from Ganache BakeClock.tsx --
     Original: pinned scroll sweeps clock hands, digital time counts,
     steps light in turn, photo fades, caption card, round sticker.
     prog = clamp(-rect.top / (offsetHeight - innerHeight));
     pin when width >= 810 and motion allowed; wrap height
     steps*75+100 vh; list mode otherwise. Helardy adaptation: the
     dial counts DAYS of honest lead time (2-3 dias), never fake
     bake hours. Hands sweep one full dial across the lead. */
  var bc = document.getElementById("bake-clock");
  if (bc) {
    var STEPS = [
      { day: "Día 0", title: "Encargas hoy",
        text: "Eliges tamaño, sabor y acabado en el constructor. Tu consulta viaja por WhatsApp y confirmamos precio final.",
        img: CDN + "HELARDY_ORIGINAL-6_copy_Large_3380eec9-37ee-4625-8641-6e9ec15f9f59.jpg?width=1100",
        alt: "Croissants del obrador Helardy" },
      { day: "Día 1", title: "En el obrador",
        text: "Tu tarta se hace a mano en Conde de Peñalver 29. Sin prisas, como todo en la maison.",
        img: CDN + "HELARDY_FEBRERO_26-61_Large_64aa098e-4f8a-4410-95f9-cbb40926310d.jpg?width=1100",
        alt: "Dulce artesano Helardy" },
      { day: "Día 2–3", title: "Lista para ti",
        text: "Recogida gratis en tienda o entrega refrigerada en Madrid por 6,90 €, gratis desde 60 €.",
        img: CDN + "HELARDY_ORIGINAL-54_copy_Large_9ac96d34-d7c5-4f45-9625-1bfc5618c106.jpg?width=1100",
        alt: "Brunch Helardy listo para servir" },
      { day: "Bodas", title: "Algo más de tiempo",
        text: "Bodas, comuniones y mesas dulces piden más antelación. Escríbenos con tiempo por WhatsApp.",
        img: CDN + "FOTOS_HELARDY_IG_MARZO_26-19_1_Large_f7ebdf36-d8e4-405a-8fcb-18a1104a06c5.jpg?width=1100",
        alt: "Gelato artesano Helardy" }
    ];
    var OBJ = CDN + "HORIZONTALES_HELARDY_WEB-1.jpg?width=400";

    /* clock() from BakeClock.tsx: face, 12 ticks (longer each 3),
       hour hand, accent minute hand, centre dot. Angles from m. */
    function clockSVG(m, size) {
      var mi = (m % 60) * 6, hr = ((m / 60) % 12) * 30, ticks = "";
      for (var k = 0; k < 12; k++) {
        ticks += '<line x1="50" y1="8" x2="50" y2="' + (k % 3 ? 12 : 15) +
          '" stroke="currentColor" stroke-width="' + (k % 3 ? 1.2 : 2.4) +
          '" transform="rotate(' + (k * 30) + ' 50 50)"/>';
      }
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true" class="ck">' +
        '<circle cx="50" cy="50" r="47" class="ck-face" stroke="currentColor" stroke-width="2.5"/>' + ticks +
        '<line class="ck-hr" x1="50" y1="50" x2="50" y2="27" stroke="currentColor" stroke-width="4" stroke-linecap="round" transform="rotate(' + hr + ' 50 50)"/>' +
        '<line class="ck-mi" x1="50" y1="54" x2="50" y2="16" stroke-width="2.2" stroke-linecap="round" transform="rotate(' + mi + ' 50 50)"/>' +
        '<circle cx="50" cy="50" r="3.6" class="ck-dot"/></svg>';
    }
    function dayLabel(prog) {
      return "DÍA " + (prog * 3).toFixed(1).replace(".", ",");
    }

    var mode = "list", raf = 0, pin = false;
    function renderBC() {
      bc.setAttribute("data-mode", mode);
      if (mode === "pin") {
        bc.innerHTML = '<div class="pin"><div class="g">' +
          '<div class="left"><div class="now">' + clockSVG(0, 150) +
          '<div class="dig" aria-live="off"><span class="dig-v">' + dayLabel(0) +
          '</span><small>DE ANTELACIÓN</small></div></div>' +
          "<ol>" + STEPS.map(function (s, k) {
            return '<li data-k="' + k + '"><span>' + s.day + "</span><b>" + s.title + "</b></li>";
          }).join("") + "</ol></div>" +
          '<div class="right">' + STEPS.map(function (s, k) {
            return '<div class="ph" data-k="' + k + '"><img src="' + s.img + '" alt="' + s.alt + '" loading="lazy"></div>';
          }).join("") +
          '<div class="obj"><img src="' + OBJ + '" alt="" loading="lazy"></div>' +
          '<div class="cap"><span class="cap-day"></span><b class="cap-title"></b><p class="cap-text"></p></div>' +
          "</div></div></div>";
      } else {
        bc.innerHTML = '<div class="pin"><div class="lst">' + STEPS.map(function (s, k) {
          return '<div class="row">' + clockSVG(k * 180, 74) +
            '<div class="t"><span>' + s.day + "</span><b>" + s.title + "</b></div>" +
            "<p>" + s.text + '</p><div class="im"><img src="' + s.img + '" alt="' + s.alt + '" loading="lazy"></div></div>';
        }).join("") + "</div></div>";
      }
    }
    function updateBC() {
      raf = 0;
      if (!pin) return;
      var r = bc.getBoundingClientRect(), run = bc.offsetHeight - window.innerHeight;
      var prog = Math.min(0.9999, Math.max(0, -r.top / Math.max(1, run)));
      var i = Math.min(STEPS.length - 1, Math.floor(prog * STEPS.length));
      var m = prog * 720; /* one full dial across the lead time */
      var hr = bc.querySelector(".ck-hr"), mi = bc.querySelector(".ck-mi");
      if (hr) hr.setAttribute("transform", "rotate(" + (((m / 60) % 12) * 30) + " 50 50)");
      if (mi) mi.setAttribute("transform", "rotate(" + ((m % 60) * 6) + " 50 50)");
      var dig = bc.querySelector(".dig-v");
      if (dig) dig.textContent = dayLabel(prog);
      bc.querySelectorAll("li").forEach(function (li, k) {
        li.classList.toggle("on", k <= i);
      });
      bc.querySelectorAll(".ph").forEach(function (ph, k) {
        ph.classList.toggle("on", k === i);
      });
      var s = STEPS[i];
      var cd = bc.querySelector(".cap-day"), ct = bc.querySelector(".cap-title"),
          cx = bc.querySelector(".cap-text");
      if (cd) cd.textContent = s.day;
      if (ct) ct.textContent = s.title;
      if (cx) cx.textContent = s.text;
    }
    function modeBC() {
      var next = window.innerWidth >= 810 && !reduced.matches;
      if (next !== pin) {
        pin = next;
        mode = pin ? "pin" : "list";
        bc.style.height = pin ? (STEPS.length * 75 + 100) + "vh" : "";
        renderBC();
      }
      if (pin) updateBC();
    }
    function onBC() { if (!raf) raf = requestAnimationFrame(updateBC); }
    renderBC();
    modeBC();
    window.addEventListener("scroll", onBC, { passive: true });
    window.addEventListener("resize", modeBC);
  }

  /* ---------- CAKE JOURNEY, ported from Ganache Journey.tsx -------
     Original: pinned sideways track, prog from scroll run, track
     translate = -dist*prog, rail fill scaleX(prog), steps light to
     round(prog*(n-1)); height 100+steps*45 vh; list grid on phones
     and reduced motion. Steps: obrador to your table. */
  var jy = document.getElementById("cake-journey");
  if (jy) {
    var JSTEPS = [
      { day: "Paso 1 · Tu mensaje", title: "Cuéntanos la ocasión",
        text: "Cumpleaños, boda, empresa o capricho. El constructor recoge tamaño, sabor, acabado y fecha.",
        img: CDN + "HELARDY_IG_ABRIL_-48_Large_40c9b585-8e14-493d-b553-b390b069fc12.jpg?width=800",
        alt: "Fachada de Helardy en Conde de Peñalver 29" },
      { day: "Paso 2 · Confirmación", title: "Precio final por WhatsApp",
        text: "La estimación va de 35 a 60 €. El precio exacto de tu tarta se confirma contigo, sin sorpresas.",
        img: CDN + "HELARDY_ORIGINAL-2_Large_03bf7a17-2ee8-47ce-85dc-5ada5a77ea4e.jpg?width=800",
        alt: "Croissant de chocolate Helardy" },
      { day: "Paso 3 · Obrador", title: "Hecha a mano",
        text: "2–3 días de obrador en Salamanca. Bodas, comuniones y mesas dulces piden algo más de tiempo.",
        img: CDN + "HELARDY_FEBRERO_26-14_copy_Large_a6f832ab-fed9-46e1-ab9c-e4de318afb98.jpg?width=800",
        alt: "Tartaletas de limón Helardy" },
      { day: "Paso 4 · Tu mesa", title: "Recoge o te la llevamos",
        text: "Recogida gratis en tienda o entrega refrigerada en Madrid por 6,90 €, gratis desde 60 €.",
        img: CDN + "HELARDY_IG_ABRIL_-8.jpg?width=800",
        alt: "Croissant de aguacate con huevo poché" }
    ];
    jy.innerHTML = '<div class="pin"><div class="rail" aria-hidden="true"><i></i></div>' +
      '<div class="vp"><div class="tr">' + JSTEPS.map(function (s) {
        return '<div class="st" role="listitem"><span class="dot" aria-hidden="true"></span>' +
          '<span class="d">' + s.day + '</span><h3 class="t">' + s.title + '</h3>' +
          '<p class="x">' + s.text + '</p><div class="im"><img src="' + s.img +
          '" alt="' + s.alt + '" loading="lazy"></div></div>';
      }).join("") + "</div></div></div>";
    var track = jy.querySelector(".tr"), fill = jy.querySelector(".rail i");
    var jraf = 0;
    function updateJY() {
      jraf = 0;
      var pinned = jy.getAttribute("data-mode") === "pin";
      if (!pinned) { track.style.transform = ""; fill.style.transform = "scaleX(1)"; return; }
      var r = jy.getBoundingClientRect(), run = jy.offsetHeight - window.innerHeight;
      var prog = Math.min(1, Math.max(0, -r.top / Math.max(1, run)));
      var dist = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
      track.style.transform = "translate3d(" + (-dist * prog) + "px,0,0)";
      fill.style.transform = "scaleX(" + prog + ")";
      var i = Math.round(prog * (JSTEPS.length - 1));
      track.querySelectorAll(".st").forEach(function (el, k) {
        el.classList.toggle("on", k <= i);
      });
    }
    function modeJY() {
      var ok = window.innerWidth >= 810 && !reduced.matches;
      jy.setAttribute("data-mode", ok ? "pin" : "list");
      jy.style.height = ok ? (100 + JSTEPS.length * 45) + "vh" : "";
      updateJY();
    }
    function onJY() { if (!jraf) jraf = requestAnimationFrame(updateJY); }
    modeJY();
    window.addEventListener("scroll", onJY, { passive: true });
    window.addEventListener("resize", modeJY);
  }
})();
