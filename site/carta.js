/* Helardy carta interactions.
   Brewora canvas components: Category Chip + sticky menu pill bar.
   Active pill follows scroll via IntersectionObserver; click sets
   it at once. No Brewora code file exists; behaviour recreated
   from the mined template. */
(function () {
  "use strict";
  var pills = Array.prototype.slice.call(
    document.querySelectorAll(".cat-pills a[href^='#']"));
  if (!pills.length) return;
  var byId = {};
  pills.forEach(function (pill) {
    byId[pill.getAttribute("href").slice(1)] = pill;
    pill.addEventListener("click", function () { setActive(pill); });
  });
  function setActive(pill) {
    pills.forEach(function (p) {
      p.classList.toggle("is-active", p === pill);
      if (p === pill) p.setAttribute("aria-current", "true");
      else p.removeAttribute("aria-current");
    });
  }
  if (!("IntersectionObserver" in window)) { setActive(pills[0]); return; }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && byId[entry.target.id]) {
        setActive(byId[entry.target.id]);
      }
    });
  }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });
  Object.keys(byId).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();
