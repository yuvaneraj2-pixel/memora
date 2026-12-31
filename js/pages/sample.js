/* ==========================================================================
   MEMORA — Page 2: Interactive Sample Website Demo
   Zero personal photos — 10 illustrated gradient placeholders clearly labeled.
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.sample = (() => {
  const { samplePhotos, sampleTimeline, sampleWishes } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;
  const { escapeHtml, burstSparkles, showToast, music } = window.MEMORA_CORE;

  let state = {
    opened: false,
    letterOpened: false,
    finalRevealed: false,
    activeFilter: "all",
    lightboxIndex: null,
    wishes: [...sampleWishes]
  };

  function getFilteredPhotos() {
    if (state.activeFilter === "all") return samplePhotos;
    return samplePhotos.filter((p) => p.category === state.activeFilter);
  }

  function renderGalleryGrid() {
    const list = getFilteredPhotos();
    return list
      .map(
        (photo) => `
        <button
          type="button"
          class="photo-placeholder-card"
          data-open-photo="${photo.id}"
          aria-label="Preview placeholder frame ${photo.id}: ${escapeHtml(photo.caption)}"
        >
          <div class="photo-frame-visual" style="--ph-bg:${photo.gradient};">
            <span class="photo-frame-index">${String(photo.id).padStart(2, "0")} / 10</span>
            ${I.camera}
            <span class="photo-here-label">YOUR PHOTO HERE</span>
            <span class="photo-placeholder-deco" aria-hidden="true"></span>
          </div>
          <div class="photo-caption-box">
            <strong>${escapeHtml(photo.caption)}</strong>
            <span>${escapeHtml(photo.sub)}</span>
          </div>
        </button>
      `
      )
      .join("");
  }

  function renderWishesGrid() {
    return state.wishes
      .map(
        (w) => `
        <article class="wish-card">
          <p class="wish-quote">“${escapeHtml(w.quote)}”</p>
          <span class="wish-author">${escapeHtml(w.author)}</span>
        </article>
      `
      )
      .join("");
  }

  function renderMusicButton() {
    const playing = music.isPlaying();
    return `
      <button
        type="button"
        id="sample-music-btn"
        class="music-toggle-btn ${playing ? "is-playing" : ""}"
        aria-pressed="${playing}"
        aria-label="${playing ? "Pause background music" : "Play background music"}"
      >
        <span class="music-btn-icon" aria-hidden="true">
          ${playing ? `<span class="eq-bars"><span></span><span></span><span></span></span>` : I.play}
        </span>
        <span class="music-btn-label">${playing ? "Pause Music" : "Play Music"}</span>
      </button>
    `;
  }

  function renderLightbox() {
    if (state.lightboxIndex === null) return "";
    const photo = samplePhotos[state.lightboxIndex];
    if (!photo) return "";
    return `
      <div class="lightbox-modal" id="sample-lightbox" role="dialog" aria-modal="true" aria-label="Sample photo placeholder preview">
        <div class="lightbox-card">
          <button type="button" class="lightbox-close" id="lightbox-close-btn" aria-label="Close preview">${I.close}</button>
          <div class="lightbox-visual" style="--ph-bg:${photo.gradient};">
            ${I.camera}
            <span class="photo-here-label" style="font-size:0.95rem;">YOUR PHOTO HERE</span>
            <span style="font-size:0.78rem;color:rgba(255,255,255,0.85);">Frame ${String(photo.id).padStart(2, "0")} of 10</span>
          </div>
          <h3 style="margin:0 0 6px;font-family:var(--font-serif);font-size:1.65rem;">${escapeHtml(photo.caption)}</h3>
          <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">
            ${escapeHtml(photo.sub)} — In your personalized MEMORA website, this frame will showcase your own cherished photograph.
          </p>
          <div class="lightbox-nav-row">
            <button type="button" class="btn btn-outline btn-sm" id="lightbox-prev">${I.arrowLeft} Previous</button>
            <button type="button" class="btn btn-outline btn-sm" id="lightbox-next">Next ${I.arrowRight}</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const timelineHtml = sampleTimeline
      .map(
        (t) => `
        <article class="timeline-item">
          <span class="timeline-node" aria-hidden="true"></span>
          <span class="timeline-date">${escapeHtml(t.date)}</span>
          <h3>${escapeHtml(t.title)}</h3>
          <p>${escapeHtml(t.text)}</p>
        </article>
      `
      )
      .join("");

    return `
      <div class="page-view">
        <!-- Visible Demo Badge Banner -->
        <div class="sample-top-banner">
          <div class="container sample-top-banner-inner">
            <span class="demo-badge">
              <span class="demo-badge-dot" aria-hidden="true"></span>
              DEMO EXPERIENCE – Your final website will be customized with your content.
            </span>
            <p class="sample-banner-note">
              Your photos, your stories, your memories – everything is personalized just for you.
            </p>
          </div>
        </div>

        <section class="sample-experience-shell">
          <div class="container">
            <!-- 1 & 2. Welcome Screen + Animated Open Surprise Button -->
            <div id="sample-gate" class="sample-welcome-gate" ${state.opened ? "hidden" : ""}>
              <div class="gate-sparkles" aria-hidden="true">
                <span class="gate-sparkle" style="top:14%;left:12%;font-size:18px;">✦</span>
                <span class="gate-sparkle" style="top:22%;right:14%;font-size:22px;animation-delay:0.8s;">✧</span>
                <span class="gate-sparkle" style="bottom:20%;left:18%;font-size:16px;animation-delay:1.5s;">✦</span>
                <span class="gate-sparkle" style="bottom:24%;right:16%;font-size:20px;animation-delay:0.4s;">♡</span>
              </div>
              <p class="gate-eyebrow">MEMORA • INTERACTIVE SAMPLE WEBSITE</p>
              <h1 class="gate-title">A Little Surprise Awaits You...</h1>
              <p class="gate-subtitle">
                Step inside and experience how a personalized website turns photos, wishes, and music into a moment they will never forget.
              </p>
              <button type="button" id="open-surprise-btn" class="btn btn-primary gate-open-btn">
                ${I.gift}
                Open Surprise
                ${I.sparkles}
              </button>
              <p class="gate-hint">Tip: You can toggle the gentle background melody anytime once inside.</p>
            </div>

            <!-- Opened Interactive Sample Experience -->
            <div id="sample-experience" ${state.opened ? "" : "hidden"}>
              <!-- Internal Sticky Toolbar with Chapter Nav & Music Toggle -->
              <div class="sample-toolbar" role="region" aria-label="Sample experience controls">
                <nav class="sample-chapter-nav" aria-label="Sample website chapters">
                  <button type="button" class="chapter-btn is-active" data-scroll-target="sec-welcome">Welcome</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-gallery">Gallery (10)</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-timeline">Timeline</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-letter">Letter</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-wishes">Wishes</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-surprise">Surprise</button>
                </nav>
                <div style="display:flex;align-items:center;gap:8px;">
                  ${renderMusicButton()}
                  <button type="button" id="replay-gate-btn" class="btn btn-outline btn-sm" style="padding:8px 14px;font-size:0.78rem;">Replay Intro</button>
                </div>
              </div>

              <div class="sample-story-stack">
                <!-- 3. Welcome Message -->
                <section id="sec-welcome" class="sample-card-section sample-welcome-message">
                  <span class="eyebrow eyebrow-pink">${I.heart} Sample Welcome Section</span>
                  <h2>Welcome To Your Little World</h2>
                  <p>
                    We created this tiny corner of the internet just to remind you how deeply appreciated you are. Every frame, every line, and every note ahead is a glimpse of how MEMORA arranges your own story into a one-of-a-kind digital keepsake.
                  </p>
                  <div class="sample-meta-pills">
                    <span class="sample-meta-pill">10 Illustrated Photo Frames</span>
                    <span class="sample-meta-pill">Interactive Story Timeline</span>
                    <span class="sample-meta-pill">Sealed Letter Reveal</span>
                    <span class="sample-meta-pill">Gentle Web Audio Melody</span>
                  </div>
                </section>

                <!-- 4. Photo Gallery (10 Attractive Placeholders) -->
                <section id="sec-gallery" class="sample-card-section">
                  <div class="section-header" style="margin-bottom:28px;">
                    <span class="eyebrow">${I.camera} Sample Photo Gallery</span>
                    <h2 class="section-title" style="font-size:clamp(1.9rem,3.6vw,2.75rem);">Moments Framed <span class="gradient-text">Just For You</span></h2>
                    <p class="section-subtitle">
                      Click any placeholder frame to preview how your photographs can open in a full-screen lightbox.
                    </p>
                  </div>

                  <div class="gallery-filters" role="group" aria-label="Filter gallery placeholders">
                    <button type="button" class="filter-pill ${state.activeFilter === "all" ? "is-active" : ""}" data-filter="all">All 10 Frames</button>
                    <button type="button" class="filter-pill ${state.activeFilter === "highlights" ? "is-active" : ""}" data-filter="highlights">Highlights</button>
                    <button type="button" class="filter-pill ${state.activeFilter === "moments" ? "is-active" : ""}" data-filter="moments">Moments</button>
                    <button type="button" class="filter-pill ${state.activeFilter === "milestones" ? "is-active" : ""}" data-filter="milestones">Milestones</button>
                  </div>

                  <div id="sample-gallery-grid" class="photo-gallery-grid">
                    ${renderGalleryGrid()}
                  </div>

                  <p class="gallery-explanation">
                    ✦ Your photos, your stories, your memories – everything is personalized just for you.
                  </p>
                </section>

                <!-- 5. Memorable Timeline -->
                <section id="sec-timeline" class="sample-card-section">
                  <div class="section-header" style="margin-bottom:34px;">
                    <span class="eyebrow eyebrow-gold">${I.clock} Memorable Timeline</span>
                    <h2 class="section-title" style="font-size:clamp(1.9rem,3.6vw,2.75rem);">Chapters Worth <span class="gradient-text">Reliving</span></h2>
                    <p class="section-subtitle">
                      Dates, places, firsts, and milestones told as a glowing visual timeline.
                    </p>
                  </div>
                  <div class="timeline-list">
                    ${timelineHtml}
                  </div>
                </section>

                <!-- 6. Personalized Letter Section -->
                <section id="sec-letter" class="sample-card-section">
                  <div class="section-header" style="margin-bottom:28px;">
                    <span class="eyebrow eyebrow-pink">${I.mail} Personalized Letter</span>
                    <h2 class="section-title" style="font-size:clamp(1.9rem,3.6vw,2.75rem);">Words From <span class="gradient-text">The Heart</span></h2>
                    <p class="section-subtitle">
                      Give your recipient an unforgettable envelope moment before reading your letter.
                    </p>
                  </div>

                  <div class="letter-stage">
                    <div id="envelope-closed" class="envelope-card" ${state.letterOpened ? "hidden" : ""}>
                      <button type="button" id="open-letter-btn" class="wax-seal-btn" aria-label="Break wax seal and open sample letter">
                        ${I.heart}
                      </button>
                      <h3 style="margin:0 0 8px;font-family:var(--font-serif);font-size:1.7rem;">A Sealed Note Awaits You</h3>
                      <p style="margin:0 0 20px;color:var(--text-secondary);font-size:0.94rem;">Tap the wax seal above to unfold this sample personalized letter.</p>
                      <button type="button" id="open-letter-cta" class="btn btn-gold btn-sm">Open Letter</button>
                    </div>

                    <article id="letter-opened" class="letter-paper" ${state.letterOpened ? "" : "hidden"}>
                      <p style="font-family:var(--font-sans);font-size:0.74rem;letter-spacing:0.18em;text-transform:uppercase;color:var(--gold-soft);margin-bottom:14px;">Sample Letter Preview</p>
                      <p>Dear You,</p>
                      <p>
                        If memories could glow like lanterns, yours would light up an entire night sky. I wanted to gather a quiet piece of our favorite moments in one place — somewhere you can open whenever you want a gentle reminder of how valued you truly are.
                      </p>
                      <p>
                        In your real MEMORA website, every single word on this paper is replaced with your own message, your inside jokes, your promises, and the feelings you want them to hold onto forever.
                      </p>
                      <p class="letter-signature">With warmth, always</p>
                      <div style="margin-top:20px;">
                        <button type="button" id="close-letter-btn" class="btn btn-outline btn-sm">Fold Letter Back</button>
                      </div>
                    </article>
                  </div>
                </section>

                <!-- 7. Beautiful Wishes Section -->
                <section id="sec-wishes" class="sample-card-section">
                  <div class="section-header" style="margin-bottom:28px;">
                    <span class="eyebrow">${I.sparkles} Wishes Wall</span>
                    <h2 class="section-title" style="font-size:clamp(1.9rem,3.6vw,2.75rem);">Beautiful Wishes <span class="gradient-text">All In One Place</span></h2>
                    <p class="section-subtitle">
                      Collect notes from family, friends, or write a series of heartfelt wishes from yourself.
                    </p>
                  </div>

                  <div id="sample-wishes-grid" class="wishes-grid">
                    ${renderWishesGrid()}
                  </div>

                  <form id="demo-wish-form" class="wish-composer">
                    <p style="margin:0;font-size:0.86rem;font-weight:600;color:var(--lavender-soft);">
                      Try adding a demo wish card (preview only — stays inside your browser session):
                    </p>
                    <div class="wish-composer-row">
                      <input id="wish-name-input" class="form-control" type="text" placeholder="Your name" maxlength="40" aria-label="Wish author name" />
                      <input id="wish-text-input" class="form-control" type="text" placeholder="Write a warm wish to preview…" maxlength="160" aria-label="Wish message" />
                      <button type="submit" class="btn btn-primary btn-sm">Add Card</button>
                    </div>
                  </form>
                </section>

                <!-- 9. Final Surprise Message -->
                <section id="sec-surprise" class="sample-card-section final-surprise-card">
                  <span class="eyebrow eyebrow-gold">${I.gift} Grand Finale</span>
                  <h2 class="section-title" style="font-size:clamp(2rem,4vw,3rem);margin-bottom:14px;">One Last <span class="gradient-text">Surprise</span></h2>
                  <p class="section-subtitle" style="max-width:560px;margin:0 auto 28px;">
                    Every MEMORA website ends with an emotional closing reveal designed to leave a lasting smile.
                  </p>

                  <div id="final-before" ${state.finalRevealed ? "hidden" : ""}>
                    <button type="button" id="reveal-final-btn" class="btn btn-gold btn-lg">
                      ${I.sparkles}
                      Reveal Final Message
                    </button>
                  </div>

                  <div id="final-revealed" class="final-revealed-box" ${state.finalRevealed ? "" : "hidden"}>
                    <h3>You Are Deeply Cherished</h3>
                    <p>
                      Thank you for experiencing this MEMORA demo. Imagine the person you love reading <em>their</em> name, seeing <em>their</em> favorite photos, hearing gentle music, and unlocking <em>your</em> message at the end of a link made solely for them.
                    </p>
                    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
                      <a href="#/packages" class="btn btn-primary">
                        Order Your Own Website — ₹699
                        ${I.arrowRight}
                      </a>
                      <button type="button" id="hide-final-btn" class="btn btn-outline">Close Reveal</button>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </section>

        <div id="lightbox-root">${renderLightbox()}</div>
      </div>
    `;
  }

  function bindGalleryClicks() {
    document.querySelectorAll("[data-open-photo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-open-photo"));
        const idx = samplePhotos.findIndex((p) => p.id === id);
        if (idx >= 0) {
          state.lightboxIndex = idx;
          updateLightbox();
        }
      });
    });
  }

  function updateLightbox() {
    const root = document.getElementById("lightbox-root");
    if (!root) return;
    root.innerHTML = renderLightbox();
    const closeBtn = document.getElementById("lightbox-close-btn");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const backdrop = document.getElementById("sample-lightbox");

    const close = () => {
      state.lightboxIndex = null;
      updateLightbox();
    };

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) close();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        state.lightboxIndex = (state.lightboxIndex - 1 + samplePhotos.length) % samplePhotos.length;
        updateLightbox();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        state.lightboxIndex = (state.lightboxIndex + 1) % samplePhotos.length;
        updateLightbox();
      });
    }
  }

  let musicListenerBound = false;

  function syncMusicBtn() {
    const btn = document.getElementById("sample-music-btn");
    if (!btn) return;
    const playing = music.isPlaying();
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    const icon = btn.querySelector(".music-btn-icon");
    if (icon) {
      icon.innerHTML = playing ? `<span class="eq-bars"><span></span><span></span><span></span></span>` : I.play;
    }
    const label = btn.querySelector(".music-btn-label");
    if (label) label.textContent = playing ? "Pause Music" : "Play Music";
  }

  function mount() {
    const gate = document.getElementById("sample-gate");
    const exp = document.getElementById("sample-experience");
    const openBtn = document.getElementById("open-surprise-btn");
    const replayBtn = document.getElementById("replay-gate-btn");

    if (openBtn && gate && exp) {
      openBtn.addEventListener("click", () => {
        const rect = openBtn.getBoundingClientRect();
        burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
        state.opened = true;
        gate.hidden = true;
        exp.hidden = false;
        showToast("Surprise opened! Scroll through or tap a chapter.");
        exp.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    if (replayBtn && gate && exp) {
      replayBtn.addEventListener("click", () => {
        state.opened = false;
        gate.hidden = false;
        exp.hidden = true;
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Chapter jump navigation
    const chapterBtns = document.querySelectorAll("[data-scroll-target]");
    chapterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        chapterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        const target = document.getElementById(btn.getAttribute("data-scroll-target"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Music toggle (synced across global event so state never desyncs)
    const musicBtn = document.getElementById("sample-music-btn");
    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        const playing = music.toggle();
        syncMusicBtn();
        showToast(playing ? "Gentle sample melody playing ♫" : "Background music paused.");
      });
    }
    if (!musicListenerBound) {
      musicListenerBound = true;
      window.addEventListener("memora:music-change", syncMusicBtn);
    }

    // Gallery filters
    const filterBtns = document.querySelectorAll("[data-filter]");
    const galleryGrid = document.getElementById("sample-gallery-grid");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeFilter = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (galleryGrid) {
          galleryGrid.innerHTML = renderGalleryGrid();
          bindGalleryClicks();
        }
      });
    });
    bindGalleryClicks();

    // Letter reveal
    const envClosed = document.getElementById("envelope-closed");
    const letterOpened = document.getElementById("letter-opened");
    const openLetter = () => {
      state.letterOpened = true;
      if (envClosed) envClosed.hidden = true;
      if (letterOpened) letterOpened.hidden = false;
    };
    const openLetterBtn = document.getElementById("open-letter-btn");
    const openLetterCta = document.getElementById("open-letter-cta");
    const closeLetterBtn = document.getElementById("close-letter-btn");
    if (openLetterBtn) openLetterBtn.addEventListener("click", openLetter);
    if (openLetterCta) openLetterCta.addEventListener("click", openLetter);
    if (closeLetterBtn) {
      closeLetterBtn.addEventListener("click", () => {
        state.letterOpened = false;
        if (letterOpened) letterOpened.hidden = true;
        if (envClosed) envClosed.hidden = false;
      });
    }

    // Demo wish composer
    const wishForm = document.getElementById("demo-wish-form");
    const wishesGrid = document.getElementById("sample-wishes-grid");
    if (wishForm && wishesGrid) {
      wishForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("wish-name-input");
        const textEl = document.getElementById("wish-text-input");
        const author = (nameEl?.value || "").trim() || "Guest Preview";
        const quote = (textEl?.value || "").trim();
        if (!quote) {
          showToast("Write a short wish message first to preview it.");
          textEl?.focus();
          return;
        }
        state.wishes.unshift({ quote, author: `${author} — Demo Preview` });
        wishesGrid.innerHTML = renderWishesGrid();
        nameEl.value = "";
        textEl.value = "";
        showToast("Demo wish card added to this preview!");
      });
    }

    // Final surprise reveal
    const revealBtn = document.getElementById("reveal-final-btn");
    const hideBtn = document.getElementById("hide-final-btn");
    const finalBefore = document.getElementById("final-before");
    const finalRevealed = document.getElementById("final-revealed");
    if (revealBtn && finalBefore && finalRevealed) {
      revealBtn.addEventListener("click", () => {
        const rect = revealBtn.getBoundingClientRect();
        burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 30);
        state.finalRevealed = true;
        finalBefore.hidden = true;
        finalRevealed.hidden = false;
      });
    }
    if (hideBtn && finalBefore && finalRevealed) {
      hideBtn.addEventListener("click", () => {
        state.finalRevealed = false;
        finalRevealed.hidden = true;
        finalBefore.hidden = false;
      });
    }

    if (state.lightboxIndex !== null) updateLightbox();
  }

  return { render, mount };
})();
