/**
 * EL'KBER COMMUNITY V2 — "The Crimson Seal" Choreography Controller
 */
(function () {
  const root = document.documentElement;
  const introEl = document.getElementById("kb-intro");
  if (!introEl) return;

  const skipBtn = document.getElementById("intro-skip");
  const PHASES = ["phase-axis", "phase-seal", "phase-title", "phase-recede", "phase-unveil"];

  let timers = [];
  let isPlaying = false;

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    timers.push(id);
    return id;
  }

  function clearTimeline() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function waitForFonts(timeoutMs = 380) {
    if (!document.fonts || !document.fonts.ready) {
      return Promise.resolve();
    }
    return Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, timeoutMs))
    ]);
  }

  function resetVisualState() {
    introEl.classList.remove(...PHASES);
    introEl.style.display = "grid";
    introEl.setAttribute("aria-hidden", "false");
    void introEl.offsetHeight;
  }

  function completeUnveil(immediate = false) {
    clearTimeline();

    if (immediate) {
      introEl.classList.add("phase-recede", "phase-unveil");
      root.setAttribute("data-intro", "done");
      schedule(() => {
        introEl.style.display = "none";
        introEl.setAttribute("aria-hidden", "true");
        isPlaying = false;
      }, 950);
      return;
    }

    introEl.classList.add("phase-recede");

    schedule(() => {
      introEl.classList.add("phase-unveil");
      root.setAttribute("data-intro", "done");
    }, 360);

    schedule(() => {
      introEl.style.display = "none";
      introEl.setAttribute("aria-hidden", "true");
      isPlaying = false;
    }, 1450);
  }

  function runSequence() {
    if (isPlaying) return;
    isPlaying = true;

    root.setAttribute("data-intro", "play");
    resetVisualState();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    waitForFonts().then(() => {
      if (!isPlaying) return;

      if (prefersReduced) {
        introEl.classList.add("phase-axis", "phase-seal", "phase-title");
        schedule(() => completeUnveil(false), 1600);
        return;
      }

      schedule(() => introEl.classList.add("phase-axis"), 120);
      schedule(() => introEl.classList.add("phase-seal"), 1020);
      schedule(() => introEl.classList.add("phase-title"), 2220);
      schedule(() => completeUnveil(false), 3950);
    });
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      if (isPlaying) completeUnveil(true);
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isPlaying) {
      completeUnveil(true);
    }
  });

  window.KBIntro = {
    replay() {
      clearTimeline();
      isPlaying = false;
      runSequence();
    }
  };

  if (root.getAttribute("data-intro") === "play") {
    runSequence();
  }
})();
