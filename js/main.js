/**
 * EL'KBER COMMUNITY V2 — Main Shell Interactions
 */
document.addEventListener("DOMContentLoaded", () => {
  const statusLabel = document.getElementById("session-status-label");
  if (statusLabel) {
    const introMode = document.documentElement.getAttribute("data-intro");
    statusLabel.textContent =
      introMode === "skip"
        ? "جلسة مستمرة (تخطي المقدمة)"
        : "دخول أول للجلسة";
  }

  const replayBtn = document.getElementById("replay-intro-btn");
  if (replayBtn && window.KBIntro) {
    replayBtn.addEventListener("click", () => {
      window.KBIntro.replay();
    });
  }
});