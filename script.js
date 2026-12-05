/* ==========================================================================
   VEKTOR — Light Editorial Portfolio Controller
   Loads videos.json (with inline fallback for file:// preview), powers
   category filtering, Quick-Pitch DM generator, toast notifications, and
   scroll-reveal animations.
   ========================================================================== */

(() => {
  "use strict";

  const STUDIO_IG_URL = "https://instagram.com/vektor.studioz";
  const STUDIO_EMAIL = "studiozvektor@gmail.com";

  /**
   * Inline fallback mirroring videos.json so double-clicking index.html
   * locally over file:// works identically to GitHub Pages.
   */
  const DEFAULT_VIDEOS = [
    {
      id: "pearl-harbor-doc",
      title: "53 Minutes: They Saw Everything (Pearl Harbor)",
      category: "Long-Form Documentary",
      aspectRatio: "16:9",
      thumbnail: "assets/thumbnails/pearl-harbor-thumbnail.png",
      youtubeUrl: "https://youtu.be/2HbKnvVLNss",
      breakdown:
        "Documentary-grade tension pacing, custom radar HUD overlays, and layered atmospheric sound design that holds viewers through every chapter."
    },
    {
      id: "bitcoin-vs-gold",
      title: "Why Bitcoin Shattered While Gold Surged",
      category: "Long-Form Documentary",
      aspectRatio: "16:9",
      thumbnail: "assets/thumbnails/bitcoin_vs_gold_thumbnail.png",
      youtubeUrl: "https://youtu.be/OjLUd6ZJIuQ",
      breakdown:
        "High-stakes macro visual storytelling with animated chart comparisons, data callouts, and kinetic headline reveals built for watch-time."
    },
    {
      id: "costco-economics",
      title: "Why Costco's Combo Is Still Locked in 2026",
      category: "Short-Form Reels",
      aspectRatio: "9:16",
      thumbnail: "assets/thumbnails/costco_hotdog_9x16_thumbnail.png",
      youtubeUrl: "https://youtu.be/2zawKqoPpjQ",
      breakdown:
        "3-second visual hook, crisp business-model motion graphics, and beat-synced SFX risers engineered to stop the Reels scroll."
    },
    {
      id: "year-one-growth",
      title: "150M+ Views in 90 Days: Year One Case Study",
      category: "Short-Form Reels",
      aspectRatio: "9:16",
      thumbnail: "assets/thumbnails/year_01_thumbnail_9x16.png",
      youtubeUrl: "https://youtu.be/ObhJeZgIv6M",
      breakdown:
        "Custom glassmorphic growth-curve timeline overlays, clean kinetic captions, and tight vocal-driven retention pacing."
    },
    {
      id: "robert-before-after",
      title: "Robert Kiyosaki: Raw Camera vs. Final Edit",
      category: "Before & After",
      aspectRatio: "16:9",
      thumbnail: "assets/thumbnails/robert_silver_16x9_thumbnail.png",
      youtubeUrl: "https://youtu.be/I-D_djdh-7k",
      breakdown:
        "Side-by-side transformation from flat raw studio footage into a color-graded, motion-graphics-driven finance breakdown with layered SFX."
    }
  ];

  const workShowcase = document.getElementById("workShowcase");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const toastEl = document.getElementById("toast");

  const pitchRadios = Array.from(document.querySelectorAll('input[name="pitchFormat"]'));
  const creatorHandleInput = document.getElementById("creatorHandle");
  const pitchPreviewEl = document.getElementById("pitchPreview");
  const copyOpenIgBtn = document.getElementById("copyOpenIgBtn");
  const sendEmailPitchBtn = document.getElementById("sendEmailPitchBtn");

  let videos = DEFAULT_VIDEOS;
  let activeFilter = "All Work";
  let toastTimer = null;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  function updateFilterCounts() {
    filterTabs.forEach((tab) => {
      const filter = tab.dataset.filter;
      const countEl = tab.querySelector("[data-count]");
      if (!countEl) return;
      const count =
        filter === "All Work"
          ? videos.length
          : videos.filter((item) => item.category === filter).length;
      countEl.textContent = String(count);
    });
  }

  function renderCard(item, index) {
    const isBeforeAfter = item.category === "Before & After";
    const aspect = item.aspectRatio === "9:16" ? "9:16" : "16:9";

    return `
      <a
        class="video-card"
        href="${escapeHtml(item.youtubeUrl)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Watch ${escapeHtml(item.title)} on YouTube"
        style="animation-delay: ${Math.min(index * 55, 260)}ms"
      >
        <div class="video-card__thumb-wrap" data-aspect="${aspect}">
          <img
            class="video-card__thumb"
            src="${escapeHtml(item.thumbnail)}"
            alt="${escapeHtml(item.title)} thumbnail"
            loading="lazy"
          />
          <div class="video-card__overlay">
            <span class="play-glass" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M6 4.2L15.8 10L6 15.8V4.2Z" fill="currentColor"/>
              </svg>
            </span>
          </div>
        </div>

        <div class="video-card__body">
          <div class="video-card__top">
            <span class="cat-badge ${isBeforeAfter ? "cat-badge--emerald" : ""}">
              ${escapeHtml(item.category)}
            </span>
            <span class="watch-hint">YouTube ↗</span>
          </div>
          <h3 class="video-card__title">${escapeHtml(item.title)}</h3>
          <p class="video-card__desc">${escapeHtml(item.breakdown)}</p>
        </div>
      </a>
    `;
  }

  function renderWorkShowcase(filter) {
    if (!workShowcase) return;

    const filtered =
      filter === "All Work"
        ? videos
        : videos.filter((item) => item.category === filter);

    const landscapeItems = filtered.filter((item) => item.aspectRatio !== "9:16");
    const verticalItems = filtered.filter((item) => item.aspectRatio === "9:16");
    const showGroupHeadings = landscapeItems.length > 0 && verticalItems.length > 0;

    let html = "";

    if (landscapeItems.length > 0) {
      html += `
        <div class="work-group">
          ${
            showGroupHeadings
              ? `<div class="work-group__header">
                  <h3 class="work-group__title">16:9 Widescreen — Documentary &amp; Before / After</h3>
                  <span class="work-group__meta">${landscapeItems.length} Videos</span>
                </div>`
              : ""
          }
          <div class="grid-16x9">
            ${landscapeItems.map((item, idx) => renderCard(item, idx)).join("")}
          </div>
        </div>
      `;
    }

    if (verticalItems.length > 0) {
      html += `
        <div class="work-group">
          ${
            showGroupHeadings
              ? `<div class="work-group__header">
                  <h3 class="work-group__title">9:16 Vertical — High-Retention Reels</h3>
                  <span class="work-group__meta">${verticalItems.length} Reels</span>
                </div>`
              : ""
          }
          <div class="grid-9x16">
            ${verticalItems.map((item, idx) => renderCard(item, idx)).join("")}
          </div>
        </div>
      `;
    }

    workShowcase.innerHTML = html;
  }

  function initFilters() {
    updateFilterCounts();

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextFilter = tab.dataset.filter;
        if (!nextFilter || nextFilter === activeFilter) return;

        activeFilter = nextFilter;
        filterTabs.forEach((t) => {
          const isActive = t.dataset.filter === activeFilter;
          t.classList.toggle("is-active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });

        renderWorkShowcase(activeFilter);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Quick-Pitch / Free Trial DM Generator
     ------------------------------------------------------------------------ */
  function buildPitchMessage() {
    const selected = document.querySelector('input[name="pitchFormat"]:checked');
    const format = selected ? selected.value : "Short-Form Reels";
    const handle = creatorHandleInput ? creatorHandleInput.value.trim() : "";
    const intro = handle ? `Hey Aryan / Vektor team — I'm ${handle}.` : "Hey Aryan / Vektor team,";

    return `${intro} I'd like to claim a Free Trial Edit for ${format}. Let me know where I can drop my raw footage link!`;
  }

  function syncPitchPreview() {
    const message = buildPitchMessage();
    if (pitchPreviewEl) {
      pitchPreviewEl.textContent = message;
    }
    if (sendEmailPitchBtn) {
      const selected = document.querySelector('input[name="pitchFormat"]:checked');
      const format = selected ? selected.value : "Free Trial Edit";
      const subject = `VEKTOR Free Trial Edit — ${format}`;
      sendEmailPitchBtn.href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }
  }

  function initPitchBuilder() {
    syncPitchPreview();

    pitchRadios.forEach((radio) => {
      radio.addEventListener("change", syncPitchPreview);
    });

    if (creatorHandleInput) {
      creatorHandleInput.addEventListener("input", syncPitchPreview);
    }

    if (copyOpenIgBtn) {
      copyOpenIgBtn.addEventListener("click", async () => {
        const message = buildPitchMessage();
        try {
          await navigator.clipboard.writeText(message);
          showToast("DM copied! Opening @vektor.studioz on Instagram...");
        } catch (_) {
          showToast("Opening @vektor.studioz on Instagram...");
        }
        window.open(STUDIO_IG_URL, "_blank", "noopener,noreferrer");
      });
    }
  }

  function initCopyEmail() {
    if (!copyEmailBtn) return;

    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.copy || STUDIO_EMAIL;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initMobileNav() {
    if (!navToggle || !mobileMenu) return;

    const setMenuState = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      mobileMenu.hidden = !open;
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });
  }

  async function loadVideosAndBoot() {
    try {
      const response = await fetch("videos.json", { cache: "no-store" });
      if (response.ok) {
        const parsed = await response.json();
        if (Array.isArray(parsed) && parsed.length > 0) {
          videos = parsed;
        }
      }
    } catch (_) {
      // Fallback to DEFAULT_VIDEOS when opened locally over file://
    }

    initFilters();
    renderWorkShowcase(activeFilter);
    initPitchBuilder();
    initCopyEmail();
    initScrollReveal();
    initMobileNav();

    const yearEl = document.getElementById("yearNow");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  loadVideosAndBoot();
})();
