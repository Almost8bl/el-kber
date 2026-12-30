/**
 * EL'KBER COMMUNITY V2 — Architectural Navigation & Global Motion System
 */
(function () {
  const root = document.documentElement;
  const pageId = root.getAttribute("data-page") || "index";
  const chapters = (window.KBData && window.KBData.chapters) || [];

  // Map dispatch detail back to chapter 04 visually
  const activeId = pageId === "dispatch" ? "dispatches" : pageId;
  const currentChapter = chapters.find((c) => c.id === activeId) || chapters[0] || {
    num: "01",
    title: "الدار",
    quote: "«الاسم هنا مبيتقالش ببلاش.»",
    image: "assets/banner-v2.jpg",
    stamp: "EL'KBER V2"
  };

  function injectGlobalShell() {
    // 1. Subtle Grain + Transition Veil + Toast
    const grain = document.createElement("div");
    grain.className = "site-grain";
    grain.setAttribute("aria-hidden", "true");
    document.body.appendChild(grain);

    const veil = document.createElement("div");
    veil.id = "page-veil";
    veil.className = "page-veil";
    document.body.appendChild(veil);

    const toast = document.createElement("div");
    toast.id = "kb-toast";
    toast.className = "kb-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);

    // 2. Architectural Right Spine Rail (No Top Navbar!)
    const spine = document.createElement("aside");
    spine.className = "kb-spine";
    spine.setAttribute("aria-label", "عمود التنقل الرئيسي");
    spine.innerHTML = `
      <a href="index.html" class="spine-seal" title="العودة إلى الدار" data-nav-link>
        <img src="assets/logo-kb.png" alt="EL'KBER" />
      </a>

      <button type="button" id="spine-trigger" class="spine-trigger" aria-expanded="false" aria-controls="kb-curtain">
        <span class="spine-bars" aria-hidden="true">
          <span></span>
          <span></span>
        </span>
        <span class="spine-chapter-meta">
          <span class="spine-num">${currentChapter.num}</span>
          <span class="spine-label">${currentChapter.title}</span>
        </span>
      </button>

      <div class="spine-foot">
        <div class="spine-progress-track" aria-hidden="true">
          <div id="spine-progress-fill" class="spine-progress-fill"></div>
        </div>
        <a href="access.html" class="spine-gate-link" data-nav-link>الباب</a>
      </div>
    `;
    document.body.appendChild(spine);

    // 3. Full-Viewport Editorial Index Curtain
    const listHtml = chapters
      .map((ch) => {
        const isCurrent = ch.id === activeId;
        return `
          <li class="curtain-item">
            <a href="${ch.href}"
               class="curtain-link ${isCurrent ? "is-active" : ""}"
               data-chapter-id="${ch.id}"
               data-nav-link>
              <span class="curtain-idx">${ch.num}</span>
              <span class="curtain-title">${ch.title}</span>
              <span class="curtain-sub">${ch.sub}</span>
            </a>
          </li>
        `;
      })
      .join("");

    const curtain = document.createElement("nav");
    curtain.id = "kb-curtain";
    curtain.className = "kb-curtain";
    curtain.setAttribute("aria-label", "فهرس الدار");
    curtain.innerHTML = `
      <div class="curtain-chapters">
        <div class="curtain-eyebrow">
          <span>INDEX // EL’KBER COMMUNITY</span>
          <span>ESC للإغلاق</span>
        </div>

        <ul class="curtain-list">
          ${listHtml}
        </ul>

        <div class="curtain-bottom-bar">
          <span>الإصدار الثاني — ٢٠٢٦</span>
          <button type="button" id="curtain-replay-intro" class="curtain-replay-btn">
            إعادة عرض المقدمة السينمائية
          </button>
        </div>
      </div>

      <div class="curtain-preview">
        <div class="curtain-preview-plate">
          <img id="curtain-preview-img" src="${currentChapter.image}" alt="EL'KBER Visual" />
          <span id="curtain-preview-stamp" class="curtain-preview-stamp">${currentChapter.stamp}</span>
        </div>

        <div class="curtain-quote-block">
          <span id="curtain-quote-tag" class="curtain-quote-tag">CHAPTER ${currentChapter.num}</span>
          <p id="curtain-quote-text" class="curtain-quote-text">${currentChapter.quote}</p>
        </div>

        <div class="curtain-meta-foot">
          <span>EST. 2024 — V2</span>
          <span>RTL // HOUSE ARCHIVE</span>
        </div>
      </div>
    `;
    document.body.appendChild(curtain);
  }

  function initInteractions() {
    const trigger = document.getElementById("spine-trigger");
    const curtain = document.getElementById("kb-curtain");
    const progressFill = document.getElementById("spine-progress-fill");
    const previewImg = document.getElementById("curtain-preview-img");
    const previewStamp = document.getElementById("curtain-preview-stamp");
    const quoteTag = document.getElementById("curtain-quote-tag");
    const quoteText = document.getElementById("curtain-quote-text");
    const replayBtn = document.getElementById("curtain-replay-intro");

    function setCurtain(open) {
      root.classList.toggle("curtain-open", open);
      if (trigger) trigger.setAttribute("aria-expanded", String(open));
    }

    if (trigger) {
      trigger.addEventListener("click", () => {
        setCurtain(!root.classList.contains("curtain-open"));
      });
    }

    // Dynamic preview hover inside curtain
    if (curtain) {
      curtain.querySelectorAll(".curtain-link").forEach((link) => {
        link.addEventListener("mouseenter", () => {
          const ch = chapters.find((c) => c.id === link.getAttribute("data-chapter-id"));
          if (!ch) return;
          if (previewImg && previewImg.getAttribute("src") !== ch.image) {
            previewImg.setAttribute("src", ch.image);
          }
          if (previewStamp) previewStamp.textContent = ch.stamp;
          if (quoteTag) quoteTag.textContent = `CHAPTER ${ch.num}`;
          if (quoteText) quoteText.textContent = ch.quote;
        });
      });
    }

    // Keyboard shortcuts: ESC closes curtain, M toggles curtain (when not typing)
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(tag);
      if (e.key === "Escape" && root.classList.contains("curtain-open")) {
        setCurtain(false);
      } else if (!isTyping && (e.key === "m" || e.key === "M")) {
        if (root.getAttribute("data-intro") !== "play") {
          setCurtain(!root.classList.contains("curtain-open"));
        }
      }
    });

    // Replay Intro from any page cleanly
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        setCurtain(false);
        if (pageId === "index" && window.KBIntro) {
          window.KBIntro.replay();
        } else {
          if (window.KBSession) window.KBSession.clear();
          navigateSmooth("index.html");
        }
      });
    }

    // Scroll Progress Thread on the Spine
    function updateScrollProgress() {
      if (!progressFill) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;
      progressFill.style.height = `${(ratio * 100).toFixed(1)}%`;
    }
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    // Smooth Page Transition Veil for internal HTML links
    function navigateSmooth(href) {
      const veil = document.getElementById("page-veil");
      if (veil) {
        veil.classList.add("is-active");
        window.setTimeout(() => {
          window.location.href = href;
        }, 260);
      } else {
        window.location.href = href;
      }
    }

    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        link.hasAttribute("target") ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      ) {
        return;
      }
      // If clicking current page exact match without hash/query, just close curtain
      const currentFile = window.location.pathname.split("/").pop() || "index.html";
      if (href === currentFile) {
        e.preventDefault();
        setCurtain(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      e.preventDefault();
      setCurtain(false);
      navigateSmooth(href);
    });

    // Subtle Scroll Reveal Observer
    const revealEls = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window && revealEls.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // Footer replay button if present
    document.querySelectorAll("[data-replay-intro]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pageId === "index" && window.KBIntro) {
          window.KBIntro.replay();
        } else {
          if (window.KBSession) window.KBSession.clear();
          navigateSmooth("index.html");
        }
      });
    });
  }

  // Global Toast Helper
  let toastTimer = null;
  window.KBToast = function (message) {
    const el = document.getElementById("kb-toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-shown");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-shown");
    }, 2800);
  };

document.addEventListener("DOMContentLoaded", () => {
    injectGlobalShell();
    initInteractions();

    // تحميل مشغّل الصوت تلقائيًا في كل صفحات الموقع
    if (!window.__KB_AUDIO_READY__ && !document.querySelector('script[src="js/intro-audio.js"]')) {
      const s = document.createElement("script");
      s.src = "js/intro-audio.js";
      document.body.appendChild(s);
    }
  });
})();
