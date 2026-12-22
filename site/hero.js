/* Walkthrough hero scrub.
   Pinned-scroll ancestor: Ganache Journey.tsx — sticky stage inside
   a tall track, progress = -rect.top / (track height - viewport).
   Helardy adaptation: progress scrubs video.currentTime with lerp;
   until assets/walkthrough.mp4 exists (or on error / reduced
   motion) place photos crossfade by the same progress. */
(function () {
  "use strict";
  var track = document.querySelector(".walk-track");
  if (!track) return;
  var video = track.querySelector("video");
  var photos = Array.prototype.slice.call(track.querySelectorAll(".walk-photo"));
  var chapters = Array.prototype.slice.call(track.querySelectorAll(".walk-chapter"));
  var hint = track.querySelector(".walk-hint");
  var bar = track.querySelector(".walk-progress span");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Chapter windows [fadeInStart, full, fadeOutStart, gone] */
  var WINDOWS = [
    [-0.02, 0.00, 0.16, 0.24],
    [0.24, 0.32, 0.44, 0.52],
    [0.52, 0.60, 0.70, 0.78],
    [0.78, 0.86, 1.01, 1.02]
  ];

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function progressOf(rect, vh) {
    var span = rect.height - vh;
    if (span <= 0) return 0;
    return clamp(-rect.top / span, 0, 1);
  }
  function chapterAlpha(p, w) {
    if (p <= w[0] || p >= w[3]) return 0;
    if (p < w[1]) return (p - w[0]) / (w[1] - w[0]);
    if (p <= w[2]) return 1;
    return 1 - (p - w[2]) / (w[3] - w[2]);
  }
  /* Photo i owns segment i of 4; crossfade in the last 35%. */
  function photoAlpha(p, i, n) {
    var seg = 1 / n, start = i * seg, end = start + seg;
    if (i === 0 && p <= start) return 1;
    if (p < start - seg * 0.35 || p > end) return i === n - 1 && p >= start ? 1 : 0;
    if (p < start) return (p - (start - seg * 0.35)) / (seg * 0.35);
    if (i === n - 1) return 1;
    if (p > end - seg * 0.35) return 1 - (p - (end - seg * 0.35)) / (seg * 0.35);
    return 1;
  }

  var target = 0, shown = 0, raf = 0, videoReady = false, duration = 0;

  function apply(p) {
    chapters.forEach(function (el, i) {
      var a = chapterAlpha(p, WINDOWS[i]);
      el.style.opacity = a.toFixed(3);
      el.style.transform = "translateY(" + ((1 - a) * 28).toFixed(1) + "px)";
      el.classList.toggle("is-live", a > 0.6);
      el.setAttribute("aria-hidden", a > 0.6 ? "false" : "true");
    });
    if (hint) hint.style.opacity = p > 0.04 ? "0" : "1";
    if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
    if (videoReady && duration > 0) {
      var t = p * Math.max(0, duration - 0.05);
      if (Math.abs(video.currentTime - t) > 0.04 && !video.seeking) {
        try { video.currentTime = t; } catch (e) { /* metadata race */ }
      }
    } else {
      photos.forEach(function (img, i) {
        var a = photoAlpha(p, i, photos.length);
        img.style.opacity = a.toFixed(3);
        img.style.transform = reduced ? "none"
          : "scale(" + (1.06 - 0.06 * clamp((p - i / photos.length) * photos.length, 0, 1)).toFixed(4) + ")";
      });
    }
  }

  function frame() {
    raf = 0;
    shown += (target - shown) * (reduced ? 1 : 0.12);
    if (Math.abs(target - shown) < 0.0004) shown = target;
    apply(shown);
    if (shown !== target) raf = requestAnimationFrame(frame);
  }
  function onScroll() {
    target = progressOf(track.getBoundingClientRect(), window.innerHeight);
    if (!raf) raf = requestAnimationFrame(frame);
  }

  if (video && !reduced) {
    /* Race fix (Kai, 22 Dec 2026): video sits high in the page with
       preload="auto" while this script runs at end of body, so
       loadedmetadata often fired BEFORE the listener attached and
       the photo slideshow ran forever. Check readyState now, listen
       to every readiness event, and force the load with a muted
       play/pause (iOS ignores preload without it). */
    var activate = function () {
      duration = video.duration || 0;
      if (duration > 0 && !videoReady) {
        videoReady = true;
        track.classList.add("has-video");
        video.pause();
        onScroll();
      }
    };
    video.addEventListener("loadedmetadata", activate);
    video.addEventListener("loadeddata", activate);
    video.addEventListener("canplay", activate);
    video.addEventListener("error", function () {
      videoReady = false;
      track.classList.remove("has-video");
      onScroll();
    }, true);
    if (video.readyState >= 1) activate();
    else {
      try { video.load(); } catch (e) { /* no-op */ }
      var kick = function () {
        if (videoReady) return;
        var p = video.play();
        if (p && p.then) p.then(function () { activate(); video.pause(); })
          .catch(function () { /* autoplay refused; metadata path stays */ });
      };
      kick();
      window.addEventListener("touchstart", kick, { once: true, passive: true });
      window.addEventListener("scroll", kick, { once: true, passive: true });
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  shown = target;
  apply(shown);

  /* Exposed for logic tests. */
  window.__walkHero = { progressOf: progressOf, chapterAlpha: chapterAlpha,
    photoAlpha: photoAlpha, WINDOWS: WINDOWS };
})();
