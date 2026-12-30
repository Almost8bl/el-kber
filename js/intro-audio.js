/**
 * EL'KBER V2 — Global Session Audio Controller
 * شغّال على كل الصفحات وبيكمّل من نفس الثانية — ولو اتقفل يفضل مقفول لحد الدخول الجاي
 */
(function () {
  if (window.__KB_AUDIO_READY__) return;
  window.__KB_AUDIO_READY__ = true;

  const STORAGE_KEY = "elkber_v2_audio_state";
  const WIN_REGEX = /__KBAUDIO__(\{.*?\})__END__/;

  function loadState() {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}

    if (typeof window.name === "string") {
      const m = window.name.match(WIN_REGEX);
      if (m) {
        try { return JSON.parse(m[1]); } catch (_) {}
      }
    }
    return { muted: false, time: 0, ended: false };
  }

  function saveState(state) {
    const str = JSON.stringify(state);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, str);
    } catch (_) {}

    if (typeof window.name === "string") {
      const token = `__KBAUDIO__${str}__END__`;
      window.name = WIN_REGEX.test(window.name)
        ? window.name.replace(WIN_REGEX, token)
        : (window.name ? `${window.name}|${token}` : token);
    }
  }

  const state = loadState();
  const audio = new Audio("assets/intro-audio.mp3");
  audio.preload = "auto";
  audio.loop = false; // لو عايزها تتعاد تلقائي خليها true
  audio.volume = 0.78;

  const ICON_ON = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <path class="wave" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      <path class="wave" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
    </svg>`;

  const ICON_MUTE = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <line x1="22" y1="9" x2="16" y2="15"></line>
      <line x1="16" y1="9" x2="22" y2="15"></line>
    </svg>`;

  const btn = document.createElement("button");
  btn.id = "kb-audio-toggle";
  btn.className = "kb-audio-toggle";
  btn.type = "button";
  btn.setAttribute("aria-label", "كتم أو تشغيل الصوت");
  document.body.appendChild(btn);

  const UNLOCK_EVENTS = [
    "pointerdown",
    "mousedown",
    "touchstart",
    "keydown",
    "click",
    "mousemove",
    "wheel",
    "scroll"
  ];

  function renderState() {
    const isOn = !state.muted && !state.ended;
    btn.innerHTML = isOn ? ICON_ON : ICON_MUTE;
    btn.classList.toggle("is-playing", isOn);
    btn.title = isOn ? "كتم الصوت" : "تشغيل الصوت";
  }

  function removeUnlockListeners() {
    UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, onUserActivity, true));
  }

  function addUnlockListeners() {
    UNLOCK_EVENTS.forEach((ev) =>
      window.addEventListener(ev, onUserActivity, { capture: true, passive: true })
    );
  }

  function tryPlay() {
    if (state.muted || state.ended) return;
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        removeUnlockListeners();
        renderState();
      }).catch(() => {
        // المتصفح مستني أول تفاعل => نسيب الـ listeners شغالة لحد ما يفتح
      });
    } else {
      removeUnlockListeners();
      renderState();
    }
  }

  function onUserActivity(e) {
    if (e.target && e.target.closest && e.target.closest("#kb-audio-toggle")) return;
    if (!state.muted && !state.ended && audio.paused) {
      tryPlay();
    }
  }

  // استرجاع نفس الثانية اللي كان واقف عندها في الصفحة اللي فاتت
  audio.addEventListener("loadedmetadata", () => {
    if (state.time > 0 && state.time < audio.duration - 0.5) {
      try { audio.currentTime = state.time; } catch (_) {}
    }
  });

  // حفظ التوقيت أثناء التشغيل عشان يكمّل بسلاسة عند التنقل
  let lastSaved = 0;
  audio.addEventListener("timeupdate", () => {
    const now = performance.now();
    if (now - lastSaved > 400 && !audio.paused) {
      lastSaved = now;
      state.time = audio.currentTime;
      saveState(state);
    }
  });

  window.addEventListener("pagehide", () => {
    if (!audio.paused) {
      state.time = audio.currentTime;
      saveState(state);
    }
  });

  // لما الصوت يخلص
  audio.addEventListener("ended", () => {
    state.ended = true;
    state.time = 0;
    saveState(state);
    removeUnlockListeners();
    renderState();
  });

  // الضغط على زر الصوت
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!state.muted && !state.ended) {
      // قفل الصوت لباقي الجلسة
      state.muted = true;
      state.time = audio.currentTime;
      audio.pause();
      removeUnlockListeners();
      saveState(state);
      renderState();
    } else {
      // لو المستخدم بنفسه حب يشغله تاني يدويًا
      state.muted = false;
      if (state.ended) {
        state.ended = false;
        state.time = 0;
        audio.currentTime = 0;
      }
      saveState(state);
      renderState();
      tryPlay();
    }
  });

  renderState();

  if (!state.muted && !state.ended) {
    addUnlockListeners();
    tryPlay();
  }
})();