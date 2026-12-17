/*
 * Two-image crossfade for the village page.
 * No library. Autoplay pauses on hover, focus, and a hidden tab.
 */
(function () {
  "use strict";

  var slider = document.querySelector("[data-slider]");
  if (!slider) {
    return;
  }

  var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-slide]"));
  var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-dot]"));
  var captions = slides.map(function (slide) {
    var image = slide.querySelector("img");
    return image ? image.getAttribute("alt") : "";
  });
  var live = slider.querySelector("[data-live]");
  var countNow = slider.querySelector("[data-count-now]");
  var digits = ["۱", "۲"];
  var toggle = slider.querySelector("[data-toggle]");
  var playIcon = toggle.querySelector("[data-icon-play]");
  var pauseIcon = toggle.querySelector("[data-icon-pause]");
  var index = 0;
  var timer = null;
  var intervalMs = 7000;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var playing = !reduceMotion;
  var pointerStartX = null;
  var ignoreClick = false;

  function show(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;

    slides.forEach(function (slide, slideIndex) {
      var active = slideIndex === index;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });

    dots.forEach(function (dot, dotIndex) {
      var active = dotIndex === index;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (live) {
      live.textContent = captions[index];
    }
    if (countNow) {
      countNow.textContent = digits[index] || String(index + 1);
    }
  }

  function armMeter() {
    slider.classList.remove("is-running");
    void slider.offsetWidth;
    if (playing) {
      slider.classList.add("is-running");
    }
  }

  function stop() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function play() {
    stop();
    if (!playing || slides.length < 2) {
      return;
    }
    armMeter();
    timer = window.setInterval(function () {
      show(index + 1);
    }, intervalMs);
  }

  function setPlaying(nextPlaying) {
    playing = nextPlaying;
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    toggle.setAttribute("aria-label", playing ? "توقف پخش" : "ادامه پخش");
    playIcon.hidden = playing;
    pauseIcon.hidden = !playing;
    slider.classList.toggle("is-paused", !playing);
    if (playing) {
      play();
    } else {
      stop();
    }
  }

  slider.querySelector("[data-prev]").addEventListener("click", function () {
    show(index - 1);
    play();
  });

  slider.querySelector("[data-next]").addEventListener("click", function () {
    show(index + 1);
    play();
  });

  dots.forEach(function (dot, dotIndex) {
    dot.addEventListener("click", function () {
      show(dotIndex);
      play();
    });
  });

  toggle.addEventListener("click", function () {
    setPlaying(!playing);
  });

  if (canHover) {
    slider.addEventListener("mouseenter", function () {
      slider.classList.add("is-paused");
      stop();
    });
    slider.addEventListener("mouseleave", function () {
      if (!playing) {
        return;
      }
      slider.classList.remove("is-paused");
      play();
    });
  }

  slider.addEventListener("focusin", function () {
    slider.classList.add("is-paused");
    stop();
  });
  slider.addEventListener("focusout", function (event) {
    if (slider.contains(event.relatedTarget) || !playing) {
      return;
    }
    slider.classList.remove("is-paused");
    play();
  });

  slider.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button")) {
      return;
    }
    pointerStartX = event.clientX;
  });

  slider.addEventListener("pointerup", function (event) {
    if (pointerStartX === null) {
      return;
    }
    var delta = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(delta) < 48) {
      return;
    }
    ignoreClick = true;
    /* In RTL, a finger moving right advances to the next image. */
    show(delta > 0 ? index + 1 : index - 1);
    play();
  });

  slider.addEventListener("click", function (event) {
    if (!ignoreClick) {
      return;
    }
    ignoreClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stop();
    } else if (playing) {
      play();
    }
  });

  document.addEventListener("keydown", function (event) {
    var tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      return;
    }
    if (event.key === "ArrowLeft") {
      show(index + 1);
    } else if (event.key === "ArrowRight") {
      show(index - 1);
    } else {
      return;
    }
    play();
  });

  show(0);
  setPlaying(playing);
})();
