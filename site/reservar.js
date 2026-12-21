/* Helardy booking prototype. No backend yet: the form builds a
   WhatsApp enquiry with the reservation summary prefilled and opens
   it. Helardy confirms the table in the chat. No fake confirmation,
   no payment. Live receipt summary behaviour follows the Ganache
   CakeBuilder.tsx sticky ticket summary. Opening hours unverified,
   so no hours or fixed slots print anywhere; the time field asks
   for a preferred time only. */

(function () {
  "use strict";

  var WA_NUMBER = "34650629771";
  var MIN_PARTY = 1;
  var MAX_PARTY = 12;

  /* ---- pure logic (unit-tested in node) ---- */

  function isoToday(now) {
    var d = now || new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function niceDate(iso) {
    if (!iso) return "";
    var parts = iso.split("-");
    if (parts.length !== 3) return iso;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString("es-ES", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
  }

  function clampParty(n) {
    n = Math.round(Number(n) || MIN_PARTY);
    return Math.min(MAX_PARTY, Math.max(MIN_PARTY, n));
  }

  function validate(state, todayIso) {
    var errors = [];
    if (!state.fecha || state.fecha < todayIso) errors.push("fecha");
    if (!state.hora) errors.push("hora");
    if (!state.nombre || !state.nombre.trim()) errors.push("nombre");
    var digits = String(state.telefono || "").replace(/\D/g, "");
    if (digits.length < 9) errors.push("telefono");
    return errors;
  }

  function buildMessage(state) {
    var lines = [
      "Hola Helardy, quiero reservar mesa.",
      "Día: " + niceDate(state.fecha),
      "Hora preferida: " + state.hora,
      "Personas: " + clampParty(state.personas),
      "Nombre: " + state.nombre.trim(),
      "Teléfono: " + state.telefono.trim()
    ];
    if (state.notas && state.notas.trim()) {
      lines.push("Notas: " + state.notas.trim());
    }
    lines.push("¿Me confirmáis la mesa? Gracias.");
    return lines.join("\n");
  }

  function waUrl(state) {
    return "https://wa.me/" + WA_NUMBER + "?text=" +
      encodeURIComponent(buildMessage(state));
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      isoToday: isoToday, niceDate: niceDate, clampParty: clampParty,
      validate: validate, buildMessage: buildMessage, waUrl: waUrl
    };
  }

  /* ---- browser wiring ---- */
  if (typeof document === "undefined") return;

  var form = document.getElementById("booking-form");
  if (!form) return;

  var fields = {
    fecha: document.getElementById("f-fecha"),
    hora: document.getElementById("f-hora"),
    nombre: document.getElementById("f-nombre"),
    telefono: document.getElementById("f-telefono"),
    notas: document.getElementById("f-notas")
  };
  var summary = {
    fecha: document.getElementById("s-fecha"),
    hora: document.getElementById("s-hora"),
    personas: document.getElementById("s-personas"),
    nombre: document.getElementById("s-nombre"),
    telefono: document.getElementById("s-telefono"),
    notas: document.getElementById("s-notas"),
    notasRow: document.getElementById("s-notas-row")
  };
  var partyOut = document.getElementById("p-value");
  var minus = document.getElementById("p-minus");
  var plus = document.getElementById("p-plus");
  var done = document.getElementById("booking-done");
  var doneLink = document.getElementById("done-link");

  var party = 2;
  fields.fecha.min = isoToday();

  function readState() {
    return {
      fecha: fields.fecha.value,
      hora: fields.hora.value,
      personas: party,
      nombre: fields.nombre.value,
      telefono: fields.telefono.value,
      notas: fields.notas.value
    };
  }

  function render() {
    var s = readState();
    summary.fecha.textContent = s.fecha ? niceDate(s.fecha) : "—";
    summary.hora.textContent = s.hora || "—";
    summary.personas.textContent = String(party);
    summary.nombre.textContent = s.nombre.trim() || "—";
    summary.telefono.textContent = s.telefono.trim() || "—";
    var hasNotas = Boolean(s.notas.trim());
    summary.notasRow.hidden = !hasNotas;
    if (hasNotas) summary.notas.textContent = s.notas.trim();
    partyOut.textContent = String(party);
    minus.disabled = party <= MIN_PARTY;
    plus.disabled = party >= MAX_PARTY;
  }

  function setError(name, on) {
    var input = fields[name];
    var err = document.getElementById("e-" + name);
    if (input) input.setAttribute("aria-invalid", on ? "true" : "false");
    if (err) err.hidden = !on;
  }

  ["fecha", "hora", "nombre", "telefono", "notas"].forEach(function (name) {
    fields[name].addEventListener("input", function () {
      setError(name, false);
      render();
    });
    fields[name].addEventListener("change", render);
  });

  minus.addEventListener("click", function () {
    party = clampParty(party - 1);
    render();
  });
  plus.addEventListener("click", function () {
    party = clampParty(party + 1);
    render();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var state = readState();
    var errors = validate(state, isoToday());
    ["fecha", "hora", "nombre", "telefono"].forEach(function (name) {
      setError(name, errors.indexOf(name) !== -1);
    });
    if (errors.length) {
      fields[errors[0]].focus();
      return;
    }
    var url = waUrl(state);
    doneLink.href = url;
    done.hidden = false;
    window.open(url, "_blank", "noopener");
    done.focus();
  });

  render();
})();
