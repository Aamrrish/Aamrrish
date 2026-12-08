(function () {
  var tween = null;
  var token = 0;

  function seek(film, time) {
    var duration = film.duration;
    if (!isFinite(duration) || duration <= 0 || !isFinite(time)) return;
    var next = Math.min(Math.max(time, 0), duration);
    film.pause();
    if (typeof film.fastSeek === "function") film.fastSeek(next);
    else film.currentTime = next;
  }

  function clearPin() {
    if (!tween) return;
    if (tween.scrollTrigger) tween.scrollTrigger.kill(true);
    tween.kill();
    tween = null;
  }

  window.startFilmScroll = function startFilmScroll(reduce) {
    var film = document.getElementById("film");
    var here = ++token;
    var mounted = false;

    clearPin();
    if (!film) return;

    if (reduce) {
      film.controls = true;
      return;
    }

    film.controls = false;
    film.pause();

    if (!document.getElementById("track") || !window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    function mount() {
      if (here !== token || mounted) return;
      mounted = true;

      tween = gsap.to({ t: 0 }, {
        t: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "#track",
          start: "top top",
          end: "bottom bottom",
          pin: "#stage",
          pinSpacing: false,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            seek(film, self.progress * film.duration);
          }
        }
      });

      if (tween.scrollTrigger) seek(film, tween.scrollTrigger.progress * film.duration);
    }

    if (film.readyState >= 1) {
      mount();
      return;
    }

    film.addEventListener("loadedmetadata", mount, { once: true });
    if (film.readyState >= 1) mount();
  };

  function boot() {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.startFilmScroll(reduce);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
