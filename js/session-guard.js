/**
 * EL'KBER COMMUNITY V2 — Zero-Flicker Session Guard
 * - Plays the intro on index.html only on initial site entry (new session).
 * - Navigating to any subpage and returning to index.html skips the intro cleanly.
 * - Closing the tab/site completely resets the session so the intro plays again on reopen.
 */
(function () {
  const SESSION_KEY = "elkber_v2_session_active";
  const FALLBACK_TOKEN = "__ELKBER_V2_SESSION__";

  function isSessionActive() {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        return true;
      }
    } catch (_) {}

    return typeof window.name === "string" && window.name.includes(FALLBACK_TOKEN);
  }

  function markSessionActive() {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch (_) {}

    if (typeof window.name === "string" && !window.name.includes(FALLBACK_TOKEN)) {
      window.name = window.name ? `${window.name}|${FALLBACK_TOKEN}` : FALLBACK_TOKEN;
    }
  }

  function clearSession() {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {}

    if (typeof window.name === "string") {
      window.name = window.name.replace(FALLBACK_TOKEN, "").replace(/^\||\|$/g, "");
    }
  }

  window.KBSession = {
    isActive: isSessionActive,
    markActive: markSessionActive,
    clear: clearSession
  };

  const root = document.documentElement;
  const page = root.getAttribute("data-page");

  if (page === "index") {
    if (isSessionActive()) {
      root.setAttribute("data-intro", "skip");
    } else {
      root.setAttribute("data-intro", "play");
      markSessionActive();
    }
  } else {
    markSessionActive();
  }
})();
