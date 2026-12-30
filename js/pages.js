/**
 * EL'KBER COMMUNITY V2 — Page-Specific Interactive Modules
 */
(function () {
  const data = window.KBData;
  if (!data) return;

  const pageId = document.documentElement.getAttribute("data-page");

  // Helper: Persistent RSVP storage
  function getRsvps() {
    try {
      return JSON.parse(localStorage.getItem("elkber_v2_rsvps") || "[]");
    } catch (_) {
      return [];
    }
  }

  function toggleRsvp(opId) {
    const list = getRsvps();
    const idx = list.indexOf(opId);
    let confirmed = false;
    if (idx === -1) {
      list.push(opId);
      confirmed = true;
    } else {
      list.splice(idx, 1);
      confirmed = false;
    }
    try {
      localStorage.setItem("elkber_v2_rsvps", JSON.stringify(list));
    } catch (_) {}
    return confirmed;
  }

  // Helper: Minimalist Countdown
  function bindCountdown(isoTarget, ids) {
    const targetMs = new Date(isoTarget).getTime();
    function tick() {
      const diff = Math.max(targetMs - Date.now(), 0);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      const pad = (n) => String(n).padStart(2, "0");
      if (ids.d) ids.d.textContent = pad(d);
      if (ids.h) ids.h.textContent = pad(h);
      if (ids.m) ids.m.textContent = pad(m);
      if (ids.s) ids.s.textContent = pad(s);
    }
    tick();
    window.setInterval(tick, 1000);
  }

  // =========================================================
  // 01. INDEX PAGE
  // =========================================================
  function initIndex() {
    // Session status indicator
    const sessEl = document.getElementById("index-session-state");
    if (sessEl) {
      const mode = document.documentElement.getAttribute("data-intro");
      sessEl.textContent = mode === "skip" ? "SESSION ACTIVE" : "FIRST ENTRY";
    }

    // Latest Families Exhibition Ledger on Homepage
    const ledger = document.getElementById("home-dispatches-ledger");
    if (ledger) {
      const families = data.familiesArchive || [];
      const familyRows = families
        .map(
          (fam) => `
          <li class="dispatch-ledger-row">
            <a href="dispatches.html#${fam.id}" class="dispatch-ledger-link">
              <span class="dl-issue" style="color: var(--cinnabar-bright);">${fam.fileNo.replace("FILE ", "")}</span>
              <div class="dl-body">
                <h3>عائلة ${fam.name} (${fam.nickname}) — ${fam.statusLabel}</h3>
                <p>${fam.statement} — ${fam.punchline}</p>
              </div>
              <span class="dl-date">${fam.photos.length} صور // ${fam.date}</span>
            </a>
          </li>
        `
        )
        .join("");

      const extraRows = (data.dispatches || [])
        .slice(0, 2)
        .map(
          (item) => `
          <li class="dispatch-ledger-row">
            <a href="dispatch.html?id=${item.id}" class="dispatch-ledger-link">
              <span class="dl-issue">${item.issue.replace("ISSUE ", "#")}</span>
              <div class="dl-body">
                <h3>${item.title}</h3>
                <p>${item.excerpt}</p>
              </div>
              <span class="dl-date">${item.date}</span>
            </a>
          </li>
        `
        )
        .join("");

      ledger.innerHTML = familyRows + extraRows;
    }

    // Next Operation Countdown
    const nextOp = data.operations.find((o) => o.status === "upcoming") || data.operations[0];
    if (nextOp) {
      const titleEl = document.getElementById("home-next-op-title");
      const descEl = document.getElementById("home-next-op-desc");
      const dateEl = document.getElementById("home-next-op-date");
      const sectorEl = document.getElementById("home-next-op-sector");
      if (titleEl) titleEl.textContent = nextOp.title;
      if (descEl) descEl.textContent = nextOp.brief;
      if (dateEl) dateEl.textContent = `${nextOp.day} ${nextOp.month}`;
      if (sectorEl) sectorEl.textContent = nextOp.sector;

      bindCountdown(nextOp.isoDate, {
        d: document.getElementById("cd-d"),
        h: document.getElementById("cd-h"),
        m: document.getElementById("cd-m"),
        s: document.getElementById("cd-s")
      });
    }

    // Subtle Scroll Parallax on Flagship Plate
    const plateImg = document.querySelector(".opening-plate-crop img");
    if (plateImg && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.addEventListener(
        "scroll",
        () => {
          const offset = Math.min(window.scrollY * 0.045, 28);
          plateImg.style.transform = `translateY(calc(-12% + ${offset}px))`;
        },
        { passive: true }
      );
    }
  }

  // =========================================================
  // 02. HERITAGE PAGE (Council Dossier Accordion)
  // =========================================================
  function initHeritage() {
    const container = document.getElementById("council-roster");
    if (!container) return;

    container.innerHTML = data.council
      .map(
        (m, idx) => `
        <div class="roster-row ${idx === 0 ? "is-open" : ""}">
          <button type="button" class="roster-trigger" aria-expanded="${idx === 0}">
            <span class="r-code">${m.code}</span>
            <span class="r-name">${m.name}</span>
            <span class="r-role">${m.role}</span>
            <span class="r-sector">${m.sector}</span>
            <span class="r-plus">+</span>
          </button>
          <div class="roster-detail" style="${idx === 0 ? "max-height: 420px;" : ""}">
            <div class="roster-detail-inner">
              <div>
                <p class="r-quote">${m.quote}</p>
                <p class="r-bio">${m.bio}</p>
              </div>
              <div class="r-facts">
                <span>الصلاحية: <strong>${m.clearance}</strong></span>
                <span>الفترة: <strong>${m.tenure}</strong></span>
                <span>القطاع: <strong dir="ltr">${m.sector}</strong></span>
              </div>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    container.querySelectorAll(".roster-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const row = btn.closest(".roster-row");
        const detail = row.querySelector(".roster-detail");
        const isOpen = row.classList.contains("is-open");

        // Close others cleanly
        container.querySelectorAll(".roster-row.is-open").forEach((other) => {
          if (other !== row) {
            other.classList.remove("is-open");
            other.querySelector(".roster-trigger").setAttribute("aria-expanded", "false");
            other.querySelector(".roster-detail").style.maxHeight = "0px";
          }
        });

        row.classList.toggle("is-open", !isOpen);
        btn.setAttribute("aria-expanded", String(!isOpen));
        detail.style.maxHeight = !isOpen ? `${detail.scrollHeight + 24}px` : "0px";
      });
    });
  }

  // =========================================================
  // 03. CHARTER PAGE (Interactive Two-Pane Legal Codex)
  // =========================================================
  function initCharter() {
    const chapterNav = document.getElementById("codex-chapter-nav");
    const articlesHost = document.getElementById("codex-articles");
    const searchInput = document.getElementById("codex-search");
    const counterEl = document.getElementById("codex-counter");
    const emptyEl = document.getElementById("codex-empty");
    if (!articlesHost) return;

    if (chapterNav) {
      chapterNav.innerHTML = data.charter
        .map(
          (ch, idx) => `
          <li>
            <a href="#${ch.id}" class="${idx === 0 ? "is-current" : ""}" data-ch-link="${ch.id}">
              <span>${ch.title}</span>
              <span class="ch-num">0${idx + 1}</span>
            </a>
          </li>
        `
        )
        .join("");
    }

    function renderCodex(query = "") {
      const q = query.trim().toLowerCase();
      let totalVisible = 0;

      articlesHost.innerHTML = data.charter
        .map((ch, chIdx) => {
          const filtered = ch.clauses.filter(
            (cl) =>
              !q ||
              cl.title.toLowerCase().includes(q) ||
              cl.text.toLowerCase().includes(q) ||
              cl.code.includes(q)
          );
          if (!filtered.length) return "";
          totalVisible += filtered.length;

          return `
            <section id="${ch.id}" class="codex-chapter-block">
              <div class="codex-chapter-title">
                <h2>${ch.title}</h2>
                <span>CH.0${chIdx + 1} // ${ch.num}</span>
              </div>
              ${filtered
                .map(
                  (cl, clIdx) => `
                  <article class="clause-item ${chIdx === 0 && clIdx === 0 && !q ? "is-open" : ""}" id="clause-${chIdx + 1}-${clIdx + 1}">
                    <button type="button" class="clause-head" aria-expanded="${chIdx === 0 && clIdx === 0 && !q}">
                      <span class="clause-code">مادة ${cl.code}</span>
                      <span class="clause-title">${cl.title}</span>
                      <span class="clause-toggle">${chIdx === 0 && clIdx === 0 && !q ? "−" : "+"}</span>
                    </button>
                    <div class="clause-body" style="${chIdx === 0 && clIdx === 0 && !q ? "max-height: 360px;" : ""}">
                      <div class="clause-body-inner">
                        <p>${cl.text}</p>
                        <div class="clause-sanction">
                          <div><strong>الجزاء المعتمد:</strong> ${cl.sanction}</div>
                          <button type="button" class="copy-clause-btn" data-copy-clause="clause-${chIdx + 1}-${clIdx + 1}">
                            نسخ الرابط
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                `
                )
                .join("")}
            </section>
          `;
        })
        .join("");

      if (counterEl) {
        counterEl.textContent = `ACTIVE ARTICLES: ${String(totalVisible).padStart(2, "0")}`;
      }
      if (emptyEl) {
        emptyEl.style.display = totalVisible === 0 ? "block" : "none";
      }

      // Bind clause accordions
      articlesHost.querySelectorAll(".clause-head").forEach((head) => {
        head.addEventListener("click", () => {
          const item = head.closest(".clause-item");
          const body = item.querySelector(".clause-body");
          const toggle = head.querySelector(".clause-toggle");
          const isOpen = item.classList.contains("is-open");

          item.classList.toggle("is-open", !isOpen);
          head.setAttribute("aria-expanded", String(!isOpen));
          toggle.textContent = !isOpen ? "−" : "+";
          body.style.maxHeight = !isOpen ? `${body.scrollHeight + 24}px` : "0px";
        });
      });

      // Bind copy link micro-interaction
      articlesHost.querySelectorAll("[data-copy-clause]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const anchor = btn.getAttribute("data-copy-clause");
          const url = `${window.location.origin}${window.location.pathname}#${anchor}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).catch(() => {});
          }
          if (window.KBToast) window.KBToast("تم نسخ رابط المادة بنجاح.");
        });
      });
    }

    renderCodex();

    if (searchInput) {
      searchInput.addEventListener("input", (e) => renderCodex(e.target.value));
    }

    // Scrollspy for sticky chapter links
    window.addEventListener(
      "scroll",
      () => {
        if (!chapterNav) return;
        const sections = articlesHost.querySelectorAll(".codex-chapter-block");
        let activeId = data.charter[0].id;
        sections.forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= 160) activeId = sec.id;
        });
        chapterNav.querySelectorAll("a").forEach((a) => {
          a.classList.toggle("is-current", a.getAttribute("data-ch-link") === activeId);
        });
      },
      { passive: true }
    );
  }

  // =========================================================
  // 04. FAMILIES EXHIBITION PAGE (معرض الكبير لتربية العائلات)
  // =========================================================
  function initDispatches() {
    const host = document.getElementById("families-exhibition-host");
    const emptyEl = document.getElementById("families-empty");
    const filterTabs = document.querySelectorAll("[data-family-filter]");
    const activeCountEl = document.getElementById("exh-active-count");
    const shotsCountEl = document.getElementById("exh-shots-count");
    if (!host) return;

    const families = data.familiesArchive || [];
    const activeTotal = families.filter((f) => f.status === "active").length;
    const totalShots = families.reduce((acc, f) => acc + (f.photos ? f.photos.length : 0), 0);

    if (activeCountEl) activeCountEl.textContent = String(activeTotal).padStart(2, "0");
    if (shotsCountEl) shotsCountEl.textContent = String(totalShots).padStart(2, "0");

    // Lightbox elements
    const lb = document.getElementById("exh-lightbox");
    const lbImg = document.getElementById("lb-img");
    const lbCounter = document.getElementById("lb-counter");
    const lbCaption = document.getElementById("lb-caption");
    const lbClose = document.getElementById("lb-close");
    const lbPrev = document.getElementById("lb-prev");
    const lbNext = document.getElementById("lb-next");

    let currentPhotos = [];
    let currentIdx = 0;

    function updateLightbox() {
      if (!currentPhotos.length || !lbImg) return;
      const item = currentPhotos[currentIdx];
      lbImg.src = item.src;
      lbImg.alt = item.caption || "";
      if (lbCounter) {
        lbCounter.innerHTML = `${String(currentIdx + 1).padStart(2, "0")} <strong>/</strong> ${String(currentPhotos.length).padStart(2, "0")}`;
      }
      if (lbCaption) {
        lbCaption.textContent = `${item.code} — ${item.caption}`;
      }
    }

    function openLightbox(photos, idx) {
      currentPhotos = photos;
      currentIdx = idx;
      updateLightbox();
      if (lb) {
        lb.classList.add("is-open");
        lb.setAttribute("aria-hidden", "false");
        document.documentElement.classList.add("drawer-open");
      }
    }

    function closeLightbox() {
      if (lb) {
        lb.classList.remove("is-open");
        lb.setAttribute("aria-hidden", "true");
        document.documentElement.classList.remove("drawer-open");
      }
    }

    function stepLightbox(dir) {
      if (!currentPhotos.length) return;
      currentIdx = (currentIdx + dir + currentPhotos.length) % currentPhotos.length;
      updateLightbox();
    }

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener("click", () => stepLightbox(1));
    if (lb) {
      lb.addEventListener("click", (e) => {
        if (e.target === lb || e.target.classList.contains("lb-stage")) closeLightbox();
      });
    }
    window.addEventListener("keydown", (e) => {
      if (!lb || !lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(1);
      if (e.key === "ArrowRight") stepLightbox(-1);
    });

    function renderFamilies(filter = "all") {
      const list = families.filter((f) => filter === "all" || f.status === filter);
      if (emptyEl) emptyEl.style.display = list.length ? "none" : "block";

      host.innerHTML = list
        .map(
          (fam) => `
          <article id="${fam.id}" class="family-dossier">
            <div class="dossier-meta-bar">
              <div class="dossier-meta-group">
                <span class="dossier-file-no">${fam.fileNo}</span>
                <span>//</span>
                <span>${fam.date}</span>
                <span>//</span>
                <span>${String(fam.photos.length).padStart(2, "0")} SHOTS</span>
              </div>
              <span class="dossier-status-pill">
                <span class="live-dot"></span>
                <span>${fam.statusLabel}</span>
              </span>
            </div>

            <div class="dossier-header-grid">
              <div class="dossier-identity">
                <span class="dossier-gen">${fam.generation}</span>
                <h2 class="dossier-name">${fam.name}</h2>
                <span class="dossier-nickname">(${fam.nickname})</span>

                <div class="dossier-cd-tag">
                  <span>حالة السي دي</span>
                  <strong>${fam.cdStatus}</strong>
                </div>
              </div>

              <div class="dossier-copy-col">
                <p class="dossier-statement">${fam.statement}</p>
                <div class="dossier-punchline">${fam.punchline}</div>
              </div>
            </div>

            <div class="dossier-gallery-wrap">
              <div class="dossier-gallery-head">
                <span>لقطات التوثيق الأصلية — اضغط على أي صورة لعرضها بالحجم الكامل</span>
                <span class="datum-code">RAW EVIDENCE <strong>//</strong> ${fam.name.toUpperCase()}</span>
              </div>

              <div class="dossier-gallery-grid">
                ${fam.photos
                  .map(
                    (photo, pIdx) => `
                    <figure class="evidence-frame" data-fam-id="${fam.id}" data-photo-idx="${pIdx}">
                      <div class="evidence-img-wrap">
                        <img src="${photo.src}" alt="${fam.name} — ${photo.caption}" loading="lazy" />
                      </div>
                      <figcaption class="evidence-bar">
                        <span class="shot-code">${photo.code}</span>
                        <span>${photo.caption}</span>
                        <span class="shot-zoom">تكبير ↗</span>
                      </figcaption>
                    </figure>
                  `
                  )
                  .join("")}
              </div>
            </div>
          </article>
        `
        )
        .join("");

      host.querySelectorAll(".evidence-frame").forEach((frame) => {
        frame.addEventListener("click", () => {
          const famId = frame.getAttribute("data-fam-id");
          const pIdx = Number(frame.getAttribute("data-photo-idx") || 0);
          const fam = families.find((f) => f.id === famId);
          if (fam) openLightbox(fam.photos, pIdx);
        });
      });
    }

    renderFamilies("all");

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        filterTabs.forEach((t) => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        renderFamilies(tab.getAttribute("data-family-filter"));
      });
    });
  }

  // =========================================================
  // 05. DISPATCH DETAIL (READING ROOM)
  // =========================================================
  function initDispatchDetail() {
    const host = document.getElementById("reading-room-host");
    if (!host) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const index = Math.max(
      data.dispatches.findIndex((d) => d.id === id),
      0
    );
    const item = data.dispatches[index];
    const prev = data.dispatches[(index - 1 + data.dispatches.length) % data.dispatches.length];
    const next = data.dispatches[(index + 1) % data.dispatches.length];

    document.title = `${item.title} — EL’KBER`;

    const paragraphs = item.body
      .map((p, i) => {
        const quoteInsert =
          i === 1
            ? `<blockquote class="reading-pullquote">${item.pullQuote}</blockquote>`
            : "";
        return `<p>${p}</p>${quoteInsert}`;
      })
      .join("");

    host.innerHTML = `
      <a href="dispatches.html" class="reading-back">→ العودة إلى أرشيف النشرة</a>

      <div class="reading-meta-row">
        <span class="cat">${item.category}</span>
        <span>${item.issue} &nbsp;·&nbsp; ${item.date} &nbsp;·&nbsp; ${item.readTime}</span>
      </div>

      <h1 class="reading-title">${item.title}</h1>
      <p class="reading-deck">${item.excerpt}</p>

      <figure class="reading-figure">
        <img src="${item.image}" alt="${item.title}" />
      </figure>

      <div class="reading-body">
        ${paragraphs}
      </div>

      <div class="reading-actions">
        <span>صدر عن المكتب الإعلامي — دار الكبير V2</span>
        <button type="button" id="share-dispatch-btn" class="kb-link-rule">نسخ رابط البيان</button>
      </div>

      <nav class="reading-nav-grid" aria-label="التنقل بين البيانات">
        <a href="dispatch.html?id=${prev.id}" class="reading-nav-card">
          <span>البيان السابق</span>
          <strong>${prev.title}</strong>
        </a>
        <a href="dispatch.html?id=${next.id}" class="reading-nav-card">
          <span>البيان التالي</span>
          <strong>${next.title}</strong>
        </a>
      </nav>
    `;

    const shareBtn = document.getElementById("share-dispatch-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(() => {});
        }
        if (window.KBToast) window.KBToast("تم نسخ رابط البيان.");
      });
    }
  }

  // =========================================================
  // 06. OPERATIONS PAGE (Schedule + Persistent RSVP + Briefing Drawer)
  // =========================================================
  function initOperations() {
    const listHost = document.getElementById("ops-schedule-list");
    const filterTabs = document.querySelectorAll("[data-op-filter]");
    const backdrop = document.getElementById("briefing-backdrop");
    const drawer = document.getElementById("briefing-drawer");
    const drawerBody = document.getElementById("briefing-drawer-body");
    const drawerClose = document.getElementById("briefing-close");
    if (!listHost) return;

    const nextOp = data.operations.find((o) => o.status === "upcoming") || data.operations[0];
    if (nextOp) {
      const nameEl = document.getElementById("ops-next-name");
      if (nameEl) nameEl.textContent = nextOp.title;
      bindCountdown(nextOp.isoDate, {
        d: document.getElementById("op-d"),
        h: document.getElementById("op-h"),
        m: document.getElementById("op-m"),
        s: document.getElementById("op-s")
      });
    }

    function closeDrawer() {
      document.documentElement.classList.remove("drawer-open");
      if (backdrop) backdrop.classList.remove("is-open");
      if (drawer) drawer.classList.remove("is-open");
    }

    function openDrawer(opId) {
      const op = data.operations.find((o) => o.id === opId);
      if (!op || !drawerBody) return;
      const confirmed = getRsvps().includes(op.id);
      const count = op.attendees + (confirmed ? 1 : 0);

      drawerBody.innerHTML = `
        <span class="op-status-tag is-${op.status}">
          <span class="dot"></span>
          <span>${op.statusLabel}</span>
        </span>
        <h2 style="font-size: 28px; margin-bottom: 12px;">${op.title}</h2>
        <p style="font-size: 15px; color: var(--bone-soft); line-height: 1.85;">${op.brief}</p>

        <div class="drawer-specs">
          <div><span>الموعد</span><strong>${op.day} ${op.month} — ${op.timeLabel}</strong></div>
          <div><span>نقطة التجمع</span><strong>${op.sector}</strong></div>
          <div><span>الزي المعتمد</span><strong>${op.dressCode}</strong></div>
          <div><span>التردد</span><strong>${op.comms}</strong></div>
        </div>

        <span style="font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.2em; color: var(--cinnabar-bright);">
          BRIEFING PROTOCOLS // ${count} مؤكدين
        </span>
        <ul class="drawer-rules">
          ${op.rules.map((r) => `<li>— ${r}</li>`).join("")}
        </ul>

        ${
          op.status !== "archived"
            ? `<button type="button" id="drawer-rsvp-btn" class="kb-btn ${confirmed ? "" : "kb-btn-crimson"}" style="width: 100%;">
                ${confirmed ? "إلغاء تأكيد الحضور" : "تأكيد حضوري في التحرك"}
              </button>`
            : `<p style="font-size: 13px; color: var(--bone-muted);">هذا التحرك مؤرشف ومغلق.</p>`
        }
      `;

      const drawerRsvp = document.getElementById("drawer-rsvp-btn");
      if (drawerRsvp) {
        drawerRsvp.addEventListener("click", () => {
          const nowConfirmed = toggleRsvp(op.id);
          if (window.KBToast) {
            window.KBToast(nowConfirmed ? "تم تسجيل حضورك في سجل الميدان." : "تم إلغاء تأكيد حضورك.");
          }
          renderList(currentFilter);
          openDrawer(op.id);
        });
      }

      document.documentElement.classList.add("drawer-open");
      if (backdrop) backdrop.classList.add("is-open");
      if (drawer) drawer.classList.add("is-open");
    }

    if (backdrop) backdrop.addEventListener("click", closeDrawer);
    if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });

    let currentFilter = "all";

    function renderList(filter = "all") {
      currentFilter = filter;
      const rsvps = getRsvps();
      const items = data.operations.filter((o) => filter === "all" || o.status === filter);

      listHost.innerHTML = items
        .map((op) => {
          const isConfirmed = rsvps.includes(op.id);
          const total = op.attendees + (isConfirmed ? 1 : 0);
          return `
            <article class="op-row">
              <div class="op-date-block">
                <strong>${op.day}</strong>
                <span>${op.month}</span>
              </div>

              <div class="op-main-info" data-open-brief="${op.id}">
                <span class="op-status-tag is-${op.status}">
                  <span class="dot"></span>
                  <span>${op.statusLabel}</span>
                </span>
                <h3>${op.title}</h3>
                <p>${op.brief}</p>
              </div>

              <div class="op-sector-col">
                <strong>${op.sector}</strong>
                <span>${total} عضو مسجل</span>
              </div>

              <div class="op-actions-col">
                <button type="button" class="brief-btn" data-open-brief="${op.id}">التفاصيل</button>
                ${
                  op.status !== "archived"
                    ? `<button type="button" class="rsvp-btn ${isConfirmed ? "is-confirmed" : ""}" data-rsvp="${op.id}">
                        ${isConfirmed ? "تم التأكيد" : "تسجيل حضور"}
                      </button>`
                    : `<span style="font-family: var(--font-mono); font-size: 11px; color: var(--bone-muted);">ARCHIVED</span>`
                }
              </div>
            </article>
          `;
        })
        .join("");

      listHost.querySelectorAll("[data-open-brief]").forEach((el) => {
        el.addEventListener("click", () => openDrawer(el.getAttribute("data-open-brief")));
      });

      listHost.querySelectorAll("[data-rsvp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nowConfirmed = toggleRsvp(btn.getAttribute("data-rsvp"));
          if (window.KBToast) {
            window.KBToast(nowConfirmed ? "تم تأكيد حضورك في التحرك." : "تم سحب تسجيل حضورك.");
          }
          renderList(currentFilter);
        });
      });
    }

    renderList("all");

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        filterTabs.forEach((t) => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        renderList(tab.getAttribute("data-op-filter"));
      });
    });
  }

  // =========================================================
  // 07. ACCESS GATE PAGE (Login & Application)
  // =========================================================
  function initAccess() {
    const tabs = document.querySelectorAll("[data-gate-mode]");
    const loginForm = document.getElementById("form-login");
    const applyForm = document.getElementById("form-apply");
    const receipt = document.getElementById("gate-receipt");
    const oathEl = document.getElementById("gate-oath");
    if (!loginForm || !applyForm) return;

    // Rotating subtle House oath
    if (oathEl && data.oaths.length) {
      let oathIdx = 0;
      window.setInterval(() => {
        oathIdx = (oathIdx + 1) % data.oaths.length;
        oathEl.style.opacity = "0";
        window.setTimeout(() => {
          oathEl.textContent = data.oaths[oathIdx];
          oathEl.style.opacity = "1";
        }, 280);
      }, 5500);
    }

    function setMode(mode) {
      if (receipt) receipt.classList.remove("is-visible");
      tabs.forEach((t) => t.classList.toggle("is-active", t.getAttribute("data-gate-mode") === mode));
      loginForm.classList.toggle("is-active", mode === "login");
      applyForm.classList.toggle("is-active", mode === "apply");
    }

    // Respect URL query (?mode=apply or ?tab=register)
    const params = new URLSearchParams(window.location.search);
    const reqMode = params.get("mode") || params.get("tab");
    if (reqMode === "apply" || reqMode === "register") {
      setMode("apply");
    } else {
      setMode("login");
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => setMode(tab.getAttribute("data-gate-mode")));
    });

    function showReceipt(code, title, text) {
      loginForm.classList.remove("is-active");
      applyForm.classList.remove("is-active");
      if (!receipt) return;
      receipt.querySelector(".receipt-code").textContent = code;
      receipt.querySelector("h3").textContent = title;
      receipt.querySelector("p").textContent = text;
      receipt.classList.add("is-visible");
    }

    // Login Handler
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = document.getElementById("login-error");
      const handle = loginForm.querySelector('[name="handle"]').value.trim();
      const pass = loginForm.querySelector('[name="password"]').value.trim();

      if (!handle || !pass) {
        err.textContent = "اكتب اسم العضوية وكلمة المرور الأول.";
        return;
      }
      if (pass.length < 4) {
        err.textContent = "كلمة المرور قصيرة زيادة عن اللزوم.";
        return;
      }
      err.textContent = "";
      try {
        sessionStorage.setItem("elkber_member_handle", handle);
      } catch (_) {}
      showReceipt(
        "ACCESS VERIFIED // KB-MEMBER",
        `أهلاً يا ${handle}`,
        "تم التحقق من بيانات دخولك بنجاح. تقدر دلوقتي تتابع التحركات القادمة أو ترجع للدار مباشرة بدون أي قيود."
      );
      if (window.KBToast) window.KBToast("تم فتح الباب — أهلاً بيك في الدار.");
    });

    // Application Handler
    applyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = document.getElementById("apply-error");
      const rpName = applyForm.querySelector('[name="rp_name"]').value.trim();
      const discord = applyForm.querySelector('[name="discord"]').value.trim();
      const age = applyForm.querySelector('[name="age"]').value.trim();
      const pitch = applyForm.querySelector('[name="pitch"]').value.trim();
      const oathChecked = applyForm.querySelector('[name="oath"]').checked;

      if (!rpName || !discord) {
        err.textContent = "اسم الشخصية ويوزر الديسكورد أساسيين عشان نراجع طلبك.";
        return;
      }
      if (!age || Number(age) < 15) {
        err.textContent = "اكتب سنك الحقيقي بشكل صحيح (الحد الأدنى ١٥ سنة).";
        return;
      }
      if (pitch.length < 15) {
        err.textContent = "اكتب سطرين واضحين عن خبرتك وليه اخترت دار الكبير.";
        return;
      }
      if (!oathChecked) {
        err.textContent = "لازم تقرّ بالتزامك بالميثاق قبل إرسال الطلب.";
        return;
      }
      err.textContent = "";
      const refNum = `KB-APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      showReceipt(
        `APPLICATION FILED // ${refNum}`,
        "طلبك وصل لمكتب القبول",
        `تم تسجيل ملفك باسم (${rpName}) برقم مرجعي ${refNum}. مسؤول البوابة هيراجع بياناتك ويتواصل معاك على ديسكورد (${discord}) خلال ٤٨ ساعة لو عدّيت الفرز الأولي.`
      );
      if (window.KBToast) window.KBToast("تم تسجيل طلب الانضمام بنجاح.");
    });

    const resetBtn = document.getElementById("receipt-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => setMode("login"));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (pageId === "index") initIndex();
    if (pageId === "heritage") initHeritage();
    if (pageId === "charter") initCharter();
    if (pageId === "dispatches") initDispatches();
    if (pageId === "dispatch") initDispatchDetail();
    if (pageId === "operations") initOperations();
    if (pageId === "access") initAccess();
  });
})();
