/* Helardy home interactions. Template code ported, not imitated. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Brewora canvas component: Drink Switcher, adapted to gelato
     flavours. Chips swap photo, name, price and note; receipt
     ticket readout updates live. No Brewora code file exists;
     behaviour recreated from the mined template. */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".f-chip"));
  var photo = document.getElementById("flavour-photo");
  var name = document.getElementById("flavour-name");
  var price = document.getElementById("flavour-price");
  var note = document.getElementById("flavour-note");
  if (chips.length && photo && name && price && note) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          c.classList.toggle("is-active", c === chip);
          c.setAttribute("aria-pressed", c === chip ? "true" : "false");
        });
        name.textContent = chip.getAttribute("data-name");
        price.textContent = chip.getAttribute("data-price");
        note.textContent = chip.getAttribute("data-note");
        var src = chip.getAttribute("data-photo");
        if (src && photo.getAttribute("src") !== src) {
          if (reduced) { photo.setAttribute("src", src); return; }
          photo.classList.add("is-swapping");
          var next = new Image();
          next.onload = function () {
            photo.setAttribute("src", src);
            photo.classList.remove("is-swapping");
          };
          next.onerror = function () { photo.classList.remove("is-swapping"); };
          next.src = src;
        }
      });
    });
  }

  /* ported from Ganache WordmarkFit.tsx
     Sizes the giant footer wordmark to fill the footer width on one
     line, leaving room for the round stamp when it sits beside it.
     Original measures text with a Range and scales font-size by
     room/need * 0.995, reruns at 300ms and 1200ms, on resize and
     when fonts load. Helardy adaptation: the wordmark is the real
     logo artwork (never retyped), so the same room/need maths
     scales the artwork width instead of a font size. gap = 20. */
  var GAP = 20;
  function wordmarkFit() {
    document.querySelectorAll("[data-wordmark-fit]").forEach(function (el) {
      var img = el.querySelector("img");
      if (!img) return;
      img.style.removeProperty("width");
      var need = img.getBoundingClientRect().width;
      var box = el.clientWidth;
      var st = el.parentElement
        ? el.parentElement.querySelector(".gn-stamp")
        : null;
      var beside = !!st && st.offsetWidth > 0 &&
        st.offsetTop + st.offsetHeight > el.offsetTop + 4;
      var room = box - (st && beside ? st.offsetWidth + GAP : 0);
      if (!need || room <= 0) return;
      var w = need * (room / need) * 0.995;
      img.style.setProperty("width", w + "px", "important");
    });
  }
  wordmarkFit();
  setTimeout(wordmarkFit, 300);
  setTimeout(wordmarkFit, 1200);
  window.addEventListener("resize", wordmarkFit);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(wordmarkFit);
  }
})();
