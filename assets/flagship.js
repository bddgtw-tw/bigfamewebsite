/* ==========================================================================
   BIG FAME Flagship Interactive Script
   - Mobile Drawer
   - Interactive Store-Space Hotspots
   - 4-Sector Switcher
   - Multi-Filter Catalog + Slide-Out Spec Drawer
   - Projects Filter
   - 4-Tab Progressive Inquiry + Pre-fill + Receipt
   ========================================================================== */

(function () {
  "use strict";
  const LP = (document.documentElement.lang || "").indexOf("ja") === 0 ? "/ja" : (document.documentElement.lang || "").indexOf("en") === 0 ? "/en" : "";

  // Company identity verification belongs with the shared company footer.
  const footer = document.querySelector(".site-footer .footer-grid");
  const companyName = footer && footer.querySelector(".ft-brand .ft-wordmark, .footer-col .brand-name");
  if (companyName && !footer.querySelector("[data-dnb-company-profile]")) {
    const profile = document.createElement("a");
    profile.href = "https://dunscertified.dnb.com.tw" +
      (LP ? "/en" : "") + "/DUNSCertifiedProfile/DCP657402814";
    profile.target = "_blank";
    profile.rel = "noopener noreferrer";
    profile.setAttribute("data-dnb-company-profile", "");
    profile.textContent = LP === "/ja" ? "D&B 第三者企業認証" :
      LP === "/en" ? "D&B D-U-N-S® Certified" : "鄧白氏第三方企業認證";
    profile.textContent += " · 65-740-2814";
    profile.style.cssText = "display:block;width:fit-content;font-size:13px;margin:0 0 8px;text-decoration:underline;";
    companyName.after(profile);
  }

  // 1. Mobile Navigation Drawer
  const navToggle = document.querySelector("[data-nav-toggle]");
  const mobileDrawer = document.querySelector("[data-mobile-drawer]");
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // 2. Interactive Store-Space Hotspots
  const hotspotDataEl = document.getElementById("bf-hotspots-data");
  if (hotspotDataEl) {
    try {
      const hotspots = JSON.parse(hotspotDataEl.textContent || "[]");
      const pins = document.querySelectorAll("[data-hotspot-id]");
      const tagEl = document.getElementById("hs-tag");
      const titleEl = document.getElementById("hs-title");
      const descEl = document.getElementById("hs-desc");
      const matEl = document.getElementById("hs-materials");
      const linkEl = document.getElementById("hs-link");
      const inqEl = document.getElementById("hs-inquiry");

      const activateHotspot = (id) => {
        const item = hotspots.find((h) => h.id === id) || hotspots[0];
        if (!item) return;
        pins.forEach((el) => {
          const isMatch = el.getAttribute("data-hotspot-id") === item.id;
          el.classList.toggle("is-active", isMatch);
          el.setAttribute("aria-pressed", String(isMatch));
        });
        if (tagEl) tagEl.textContent = item.tag;
        if (titleEl) titleEl.textContent = item.title;
        if (descEl) descEl.textContent = item.desc;
        if (matEl) matEl.textContent = item.materials;
        if (linkEl) {
          linkEl.textContent = item.linkLabel + " →";
          linkEl.setAttribute("href", item.linkHref);
        }
        if (inqEl) {
          inqEl.setAttribute("href", item.inquiryHref);
        }
      };

      pins.forEach((el) => {
        el.addEventListener("click", () => {
          activateHotspot(el.getAttribute("data-hotspot-id"));
        });
      });
    } catch (e) {
      // ignore malformed json
    }
  }

  // 3. 4-Sector Interactive Switcher
  const sectorTabs = document.querySelectorAll("[data-sector-tab]");
  const sectorPanels = document.querySelectorAll("[data-sector-panel]");
  if (sectorTabs.length && sectorPanels.length) {
    sectorTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-sector-tab");
        sectorTabs.forEach((t) => {
          const active = t.getAttribute("data-sector-tab") === target;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        sectorPanels.forEach((p) => {
          p.classList.toggle("is-active", p.getAttribute("data-sector-panel") === target);
        });
      });
    });
  }

  // 4. Filterable Grids (Catalog & Projects)
  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const groupName = group.getAttribute("data-filter-group");
    const buttons = group.querySelectorAll("[data-filter]");
    const items = document.querySelectorAll(`[data-filter-item="${groupName}"]`);
    const countEl = document.querySelector(`[data-filter-count="${groupName}"]`);

    const applyFilter = (val) => {
      let visible = 0;
      buttons.forEach((b) => {
        const active = b.getAttribute("data-filter") === val;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      items.forEach((item) => {
        const match = val === "all" || item.getAttribute("data-category") === val;
        item.classList.toggle("is-hidden", !match);
        if (match) visible += 1;
      });
      if (countEl) countEl.textContent = String(visible);
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.getAttribute("data-filter")));
    });

    // Optional URL ?cat= pre-filter
    const params = new URLSearchParams(window.location.search);
    const presetCat = params.get("cat");
    if (presetCat && Array.from(buttons).some((b) => b.getAttribute("data-filter") === presetCat)) {
      applyFilter(presetCat);
    }
  });

  // 5. Slide-Out Spec Drawer (Okamura-inspired)
  const catalogDataEl = document.getElementById("bf-catalog-data");
  const drawer = document.getElementById("bf-spec-drawer");
  const backdrop = document.getElementById("bf-drawer-backdrop");
  if (catalogDataEl && drawer && backdrop) {
    let catalogItems = [];
    try {
      catalogItems = JSON.parse(catalogDataEl.textContent || "[]");
    } catch (e) {
      catalogItems = [];
    }

    const dCode = document.getElementById("drawer-code");
    const dTitle = document.getElementById("drawer-title");
    const dBadge = document.getElementById("drawer-badge");
    const dImg = document.getElementById("drawer-img");
    const dSummary = document.getElementById("drawer-summary");
    const dSpecs = document.getElementById("drawer-specs");
    const dDetailLink = document.getElementById("drawer-detail-link");
    const dInquiryLink = document.getElementById("drawer-inquiry-link");

    const closeDrawer = () => {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openDrawer = (slug) => {
      const item = catalogItems.find((c) => c.slug === slug);
      if (!item) return;
      if (dCode) dCode.textContent = item.code;
      if (dTitle) dTitle.textContent = item.title;
      if (dBadge) dBadge.textContent = item.evidenceType;
      if (dImg) {
        dImg.src = item.image;
        dImg.alt = item.title;
      }
      if (dSummary) dSummary.textContent = item.summary;
      if (dSpecs) {
        dSpecs.innerHTML = Object.entries(item.specs || {})
          .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
          .join("");
      }
      if (dDetailLink) dDetailLink.href = `${LP}/catalog/${item.slug}/`;
      const mode = item.category === "parts" ? "quote" : "budget";
      if (dInquiryLink) dInquiryLink.href = `${LP}/inquiry/?mode=${mode}&item=${item.slug}`;

      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    document.querySelectorAll("[data-open-drawer]").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer(btn.getAttribute("data-open-drawer")));
    });

    drawer.querySelectorAll("[data-close-drawer]").forEach((btn) => {
      btn.addEventListener("click", closeDrawer);
    });
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer();
    });
  }

  // 5b. Count clicks on the sales email link (GA4 event "contact_email_click")
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest && ev.target.closest('a[href^="mailto:"]');
    if (a && typeof window.gtag === "function") {
      window.gtag("event", "contact_email_click", { page_language: document.documentElement.lang, link_location: location.pathname });
      // also count it as a lead (generate_lead is already a GA4 key event)
      window.gtag("event", "generate_lead", { form_mode: "email", page_language: document.documentElement.lang, link_location: location.pathname });
    }
  });

  // 5c. Count clicks that lead to the inquiry form (GA4 event "inquiry_start")
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest && ev.target.closest('a[href*="/inquiry/"]');
    if (!a || typeof window.gtag !== "function") return;
    let item;
    try { item = new URL(a.href, location.href).searchParams.get("item") || undefined; } catch (e) {}
    window.gtag("event", "inquiry_start", { page_language: document.documentElement.lang, link_location: location.pathname, item_code: item });
  });

  // 5d. Case pages read to the end (GA4 event "case_read", once per page view)
  if (/\/projects\/[^/]+\/$/.test(location.pathname)) {
    let sentCase = false;
    const onScroll = () => {
      if (sentCase) return;
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight * 0.9) {
        sentCase = true;
        window.removeEventListener("scroll", onScroll);
        if (typeof window.gtag === "function") {
          window.gtag("event", "case_read", { page_language: doc.lang, link_location: location.pathname });
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // 6. Inquiry flow (4 modes) — submits to Web3Forms, which emails the inbox
  const inqTabs = document.querySelectorAll("[data-inquiry-tab]");
  const inqForm = document.getElementById("bf-inquiry-form");
  let T = {};
  try { T = JSON.parse((document.getElementById("bf-inquiry-text") || {}).textContent || "{}"); } catch (e) {}
  if (inqForm && T.modes) {
    const modeInput = document.getElementById("inq-mode");
    const itemInput = document.getElementById("inq-item");
    const hintBox = document.getElementById("inq-mode-hint");
    const submitBtn = document.getElementById("inq-submit-btn");
    const receipt = document.getElementById("inq-receipt");
    const receiptTitle = document.getElementById("inq-receipt-title");
    const receiptText = document.getElementById("inq-receipt-text");
    const emailPanel = document.getElementById("inq-email-panel");
    const formFieldsWrap = document.getElementById("inq-form-fields");
    const subjectInput = document.getElementById("inq-subject");
    const modeMeta = T.modes;

    const setMode = (mode) => {
      const safeMode = modeMeta[mode] ? mode : "budget";
      inqTabs.forEach((t) => {
        const active = t.getAttribute("data-inquiry-tab") === safeMode;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (modeInput) modeInput.value = safeMode;
      if (hintBox) hintBox.textContent = modeMeta[safeMode].hint;
      if (submitBtn) submitBtn.textContent = modeMeta[safeMode].btn;
      if (emailPanel && formFieldsWrap) {
        const isEmail = safeMode === "email";
        emailPanel.style.display = isEmail ? "block" : "none";
        formFieldsWrap.style.display = isEmail ? "none" : "block";
      }
      if (receipt) receipt.classList.remove("is-visible");
    };

    inqTabs.forEach((t) => {
      t.addEventListener("click", () => setMode(t.getAttribute("data-inquiry-tab")));
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get("mode")) setMode(params.get("mode"));
    else setMode("budget");
    if (params.get("item") && itemInput) itemInput.value = params.get("item");

    inqForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!inqForm.checkValidity()) { inqForm.reportValidity(); return; }
      const fd = new FormData(inqForm);
      const mode = (fd.get("mode") || "budget").toString();
      const item = (fd.get("item") || "").toString().trim();
      if (subjectInput) subjectInput.value = `[bigfame.co ${document.documentElement.lang}] ${mode}${item ? " · " + item : ""}`;
      const body = new FormData(inqForm);
      const label = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = T.sending; }
      let ok = false;
      try {
        const res = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body });
        const j = await res.json();
        ok = res.ok && j.success;
      } catch (err) { ok = false; }
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = label; }
      if (receiptTitle) receiptTitle.textContent = ok ? T.okTitle : T.errTitle;
      if (receiptText) receiptText.textContent = ok ? T.okText : T.errText;
      if (receipt) receipt.classList.add("is-visible");
      if (ok && typeof window.gtag === "function") {
        window.gtag("event", "generate_lead", { form_mode: mode, page_language: document.documentElement.lang, item_code: item || undefined });
      }
      if (ok) inqForm.reset();
    });

    const copyBtn = document.getElementById("bf-copy-email");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(T.email).then(() => {
          const prev = copyBtn.textContent;
          copyBtn.textContent = T.copied;
          setTimeout(() => { copyBtn.textContent = prev; }, 2200);
        });
      });
    }
  }
})();
