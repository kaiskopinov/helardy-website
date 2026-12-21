/* Helardy EN/ES language switch — core.
   Dictionaries: page dict files merge into window.HELARDY_I18N as
   { "Spanish string": "English string" } and load BEFORE this file.
   Walker trim-matches exact Spanish strings (whitespace collapsed),
   preserves surrounding whitespace, stores originals so ES restores
   byte-for-byte. Dynamic nodes (builder receipt, flavour switcher)
   re-apply through a MutationObserver. Choice persists in
   localStorage 'helardy-lang'; default 'es'.
   Toggle markup (copy exactly on every page, in header next to the
   Reservar button):
   <div class="lang-switch" role="group" aria-label="Idioma / Language"><button type="button" data-lang="es">ES</button><button type="button" data-lang="en">EN</button></div>
   Styles: components.css, .lang-switch block. */
(function () {
  "use strict";

  var DICT = window.HELARDY_I18N || {};
  var ATTRS = ["placeholder", "aria-label", "title", "alt"];
  var SKIP = "script, style, textarea, .lang-switch, [data-no-i18n]";

  var lang = "es";
  try {
    var saved = window.localStorage.getItem("helardy-lang");
    if (saved === "en" || saved === "es") lang = saved;
  } catch (e) { /* storage unavailable: session-only switch */ }

  var textOriginals = new WeakMap(); /* text node -> original full text */
  var attrOriginals = new WeakMap(); /* element -> {attr: original value} */
  var metaOriginal = null;

  function keyOf(s) {
    return s.trim().replace(/\s+/g, " ");
  }

  function translateTextNode(node) {
    var parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    var current = node.nodeValue;
    if (!current || !current.trim()) return;
    var original = textOriginals.get(node);
    if (original !== undefined) {
      var origKey = keyOf(original);
      var translated = DICT[origKey];
      if (lang === "en") {
        if (keyOf(current) === origKey && translated) {
          /* rebuild from stored original whitespace */
          var lead = original.match(/^\s*/)[0];
          var tail = original.match(/\s*$/)[0];
          node.nodeValue = lead + translated + tail;
        } else if (keyOf(current) !== origKey &&
            (!translated || keyOf(current) !== keyOf(translated))) {
          /* node was re-rendered with fresh Spanish: re-capture */
          textOriginals.set(node, current);
          translateTextNode(node);
        }
      } else if (translated && keyOf(current) === keyOf(translated)) {
        node.nodeValue = original;
      }
      return;
    }
    if (lang !== "en") return;
    var key = keyOf(current);
    var en = DICT[key];
    if (!en) return;
    textOriginals.set(node, current);
    var leadWs = current.match(/^\s*/)[0];
    var tailWs = current.match(/\s*$/)[0];
    node.nodeValue = leadWs + en + tailWs;
  }

  function translateAttrs(el) {
    if (el.closest && el.closest(".lang-switch")) return;
    var stored = attrOriginals.get(el);
    ATTRS.forEach(function (attr) {
      var current = el.getAttribute(attr);
      if (current === null || !current.trim()) return;
      var original = stored && stored[attr];
      if (original !== undefined) {
        var en = DICT[keyOf(original)];
        if (lang === "en") {
          if (keyOf(current) === keyOf(original) && en) {
            el.setAttribute(attr, en);
          } else if (keyOf(current) !== keyOf(original) &&
            (!en || keyOf(current) !== keyOf(en))) {
            stored[attr] = current; /* re-rendered fresh Spanish */
            translateAttrs(el);
          }
        } else if (en && keyOf(current) === keyOf(en)) {
          el.setAttribute(attr, original);
        }
        return;
      }
      if (lang !== "en") return;
      var translated = DICT[keyOf(current)];
      if (!translated) return;
      if (!stored) { stored = {}; attrOriginals.set(el, stored); }
      stored[attr] = current;
      el.setAttribute(attr, translated);
    });
  }

  function translateMeta() {
    var meta = document.querySelector('meta[name="description"]');
    if (!meta) return;
    var current = meta.getAttribute("content") || "";
    if (metaOriginal === null) {
      if (lang === "en" && DICT[keyOf(current)]) {
        metaOriginal = current;
        meta.setAttribute("content", DICT[keyOf(current)]);
      }
      return;
    }
    var en = DICT[keyOf(metaOriginal)];
    if (!en) return;
    meta.setAttribute("content", lang === "en" ? en : metaOriginal);
  }

  var observer = null;

  function apply(root) {
    if (observer) observer.disconnect();
    var scope = root || document.documentElement;
    if (scope.nodeType === 3) {
      translateTextNode(scope);
    } else if (scope.nodeType === 1) {
      if (scope.hasAttribute) translateAttrs(scope);
      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) translateTextNode(node);
      scope.querySelectorAll(
        "[placeholder], [aria-label], [title], [alt]"
      ).forEach(translateAttrs);
    }
    translateMeta();
    if (observer && document.body) observe();
  }

  function observe() {
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true
    });
  }

  function syncToggle() {
    document.querySelectorAll(".lang-switch [data-lang]").forEach(
      function (btn) {
        var active = btn.getAttribute("data-lang") === lang;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
  }

  function setLang(next) {
    if (next !== "en" && next !== "es") return;
    lang = next;
    try { window.localStorage.setItem("helardy-lang", lang); } catch (e) {}
    document.documentElement.lang = lang;
    syncToggle();
    apply();
    document.dispatchEvent(new CustomEvent("helardy:lang", {
      detail: { lang: lang }
    }));
  }

  window.helardyLang = function () { return lang; };
  window.helardySetLang = setLang;

  document.addEventListener("click", function (event) {
    var btn = event.target.closest(".lang-switch [data-lang]");
    if (btn) setLang(btn.getAttribute("data-lang"));
  });

  function init() {
    document.documentElement.lang = lang;
    syncToggle();
    observer = new MutationObserver(function (mutations) {
      /* Re-apply to added/changed nodes only. apply() disconnects
         first, so our own writes never loop back in. */
      var roots = [];
      mutations.forEach(function (m) {
        if (m.type === "characterData") roots.push(m.target);
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 1 || n.nodeType === 3) roots.push(n);
        });
      });
      roots.forEach(function (r) { apply(r); });
    });
    apply();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
