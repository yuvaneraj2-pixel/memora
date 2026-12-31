/* ==========================================================================
   MEMORA — Page 2: Upgraded Interactive Sample Website Demo
   Detailed, neat, richly animated — ZERO real personal photographs.
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.sample = (() => {
  const { samplePhotos, sampleTimeline, sampleReasons, sampleWishes, brand } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;
  const { escapeHtml, burstSparkles, showToast, music, prefersReducedMotion } = window.MEMORA_CORE;

  let state = {
    opened: false,
    mood: "romance", // romance | gold | aurora
    letterOpened: false,
    letterFast: false,
    finalRevealed: false,
    activeFilter: "all",
    lightboxIndex: null,
    slideshowActive: false,
    flippedCards: new Set(),
    wishes: sampleWishes.map((w) => ({ ...w, liked: false }))
  };

  let musicListenerBound = false;
  let keyListenerBound = false;
  let slideshowTimer = null;
  let chapterObserver = null;
  let counterTimer = null;
  let progressBound = false;

  const sampleMoods = [
    { id: "romance", label: "Midnight Romance", swatch: "linear-gradient(135deg,#ff5fa2,#b892ff)" },
    { id: "gold", label: "Golden Celebration", swatch: "linear-gradient(135deg,#f4c97a,#c48b3b)" },
    { id: "aurora", label: "Aurora Friendship", swatch: "linear-gradient(135deg,#4fd1c5,#7f8cff)" }
  ];

  function getFilteredPhotos() {
    if (state.activeFilter === "all") return samplePhotos;
    return samplePhotos.filter((p) => p.category === state.activeFilter);
  }

  function renderGalleryGrid() {
    const list = getFilteredPhotos();
    return list
      .map(
        (photo, idx) => `
        <button
          type="button"
          class="photo-placeholder-card sample-photo-anim"
          style="--ph-delay:${idx * 45}ms;"
          data-open-photo="${photo.id}"
          aria-label="Preview placeholder frame ${photo.id}: ${escapeHtml(photo.caption)}"
        >
          <div class="photo-frame-visual" style="--ph-bg:${photo.gradient};">
            <span class="photo-frame-index">${String(photo.id).padStart(2, "0")} / 10</span>
            <span class="photo-frame-corner" aria-hidden="true">${I.sparkles}</span>
            <div class="photo-icon-ring">${I.camera}</div>
            <span class="photo-here-label">YOUR PHOTO HERE</span>
            <span class="photo-tap-hint">Tap to preview</span>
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

  function renderReasonsGrid() {
    return sampleReasons
      .map((r) => {
        const flipped = state.flippedCards.has(r.num);
        return `
        <button
          type="button"
          class="reason-flip-card ${flipped ? "is-flipped" : ""}"
          data-flip-card="${r.num}"
          aria-pressed="${flipped}"
          aria-label="${flipped ? escapeHtml(r.backText) : `Reveal note ${r.num}: ${escapeHtml(r.frontTitle)}`}"
        >
          <div class="reason-flip-inner">
            <div class="reason-face reason-front">
              <span class="reason-num">${r.num}</span>
              <div class="reason-front-icon">${I.heart}</div>
              <h3>${escapeHtml(r.frontTitle)}</h3>
              <span class="reason-tap-cue">${I.sparkles} ${escapeHtml(r.frontHint)}</span>
            </div>
            <div class="reason-face reason-back">
              <span class="reason-num" style="color:var(--s-accent-soft);">Note ${r.num}</span>
              <p>“${escapeHtml(r.backText)}”</p>
              <span class="reason-tap-cue">Tap to flip back</span>
            </div>
          </div>
        </button>
      `;
      })
      .join("");
  }

  function renderWishesGrid() {
    return state.wishes
      .map(
        (w, i) => `
        <article class="wish-card wish-card-neat">
          <span class="wish-quote-mark" aria-hidden="true">“</span>
          <p class="wish-quote">${escapeHtml(w.quote)}</p>
          <div class="wish-footer-row">
            <span class="wish-author">${escapeHtml(w.author)}</span>
            <button
              type="button"
              class="wish-like-btn ${w.liked ? "is-liked" : ""}"
              data-like-wish="${i}"
              aria-pressed="${w.liked}"
              aria-label="${w.liked ? "Remove heart" : "Send heart"}"
            >
              <span class="wish-like-icon" aria-hidden="true">${w.liked ? "♥" : "♡"}</span>
              <span>${w.likes || 0}</span>
            </button>
          </div>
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

  function renderMoodSwitcher() {
    return `
      <div class="sample-mood-bar" role="group" aria-label="Preview sample color mood">
        <span class="sample-mood-caption">${I.palette} Try a mood:</span>
        <div class="sample-mood-pills">
          ${sampleMoods
            .map(
              (m) => `
            <button
              type="button"
              class="sample-mood-pill ${state.mood === m.id ? "is-active" : ""}"
              data-set-mood="${m.id}"
              aria-pressed="${state.mood === m.id}"
            >
              <span class="mood-dot" style="background:${m.swatch};" aria-hidden="true"></span>
              <span>${escapeHtml(m.label)}</span>
            </button>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderLightbox() {
    if (state.lightboxIndex === null) return "";
    const photo = samplePhotos[state.lightboxIndex];
    if (!photo) return "";
    return `
      <div class="lightbox-modal" id="sample-lightbox" role="dialog" aria-modal="true" aria-label="Sample photo placeholder preview">
        <div class="lightbox-card lightbox-card-neat">
          <button type="button" class="lightbox-close" id="lightbox-close-btn" aria-label="Close preview">${I.close}</button>
          <div class="lightbox-visual" style="--ph-bg:${photo.gradient};">
            <span class="lightbox-frame-chip">Frame ${String(photo.id).padStart(2, "0")} of 10</span>
            <div class="photo-icon-ring photo-icon-ring-lg">${I.camera}</div>
            <span class="photo-here-label" style="font-size:1rem;">YOUR PHOTO HERE</span>
            <span style="font-size:0.78rem;color:rgba(255,255,255,0.88);">Full-resolution customer photo displays here</span>
          </div>
          <h3 style="margin:0 0 6px;font-family:var(--font-serif);font-size:1.75rem;">${escapeHtml(photo.caption)}</h3>
          <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">
            ${escapeHtml(photo.sub)} — Use arrow keys or the buttons below to browse all 10 frames.
          </p>
          <div class="lightbox-nav-row">
            <button type="button" class="btn btn-outline btn-sm" id="lightbox-prev">${I.arrowLeft} Prev</button>
            <button type="button" class="btn btn-outline btn-sm" id="lightbox-slideshow">
              ${state.slideshowActive ? "Pause Slide" : `${I.play} Auto Slide`}
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="lightbox-next">Next ${I.arrowRight}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderLetterLines() {
    const lines = [
      "Dear You,",
      "If memories could glow like lanterns, yours would light up an entire night sky. I wanted to gather a quiet piece of our favorite moments in one place — somewhere you can open whenever you want a gentle reminder of how valued you truly are.",
      "In your real MEMORA website, every single word on this paper is replaced with your own message, your inside jokes, your promises, and the feelings you want them to hold onto forever."
    ];
    return lines
      .map(
        (text, i) =>
          `<p class="letter-line ${state.letterFast ? "is-instant" : ""}" style="--line-delay:${i * 220}ms;">${escapeHtml(text)}</p>`
      )
      .join("");
  }

  function render() {
    const timelineHtml = sampleTimeline
      .map(
        (t, idx) => `
        <article class="timeline-item timeline-item-alt ${idx % 2 === 0 ? "is-left" : "is-right"} sample-reveal" style="--sr-delay:${idx * 90}ms;">
          <span class="timeline-node" aria-hidden="true">${I[t.icon] || I.sparkles}</span>
          <div class="timeline-card-inner">
            <div class="timeline-meta-row">
              <span class="timeline-date">${escapeHtml(t.date)}</span>
              <span class="timeline-tag-pill">${escapeHtml(t.tag)}</span>
            </div>
            <h3>${escapeHtml(t.title)}</h3>
            <p>${escapeHtml(t.text)}</p>
          </div>
        </article>
      `
      )
      .join("");

    return `
      <div class="page-view sample-theme-scope" id="sample-theme-scope" data-sample-mood="${state.mood}">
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
            <!-- 1 & 2. Upgraded Cinematic Welcome Gate -->
            <div id="sample-gate" class="sample-welcome-gate" ${state.opened ? "hidden" : ""}>
              <div class="gate-orbit-ring gate-orbit-1" aria-hidden="true"></div>
              <div class="gate-orbit-ring gate-orbit-2" aria-hidden="true"></div>
              <div class="gate-sparkles" aria-hidden="true">
                <span class="gate-sparkle" style="top:14%;left:11%;font-size:18px;">✦</span>
                <span class="gate-sparkle" style="top:20%;right:13%;font-size:22px;animation-delay:0.7s;">✧</span>
                <span class="gate-sparkle" style="bottom:20%;left:15%;font-size:16px;animation-delay:1.4s;">✦</span>
                <span class="gate-sparkle" style="bottom:24%;right:15%;font-size:20px;animation-delay:0.4s;">♡</span>
                <span class="gate-sparkle" style="top:54%;left:7%;font-size:13px;animation-delay:1.9s;">⋆</span>
                <span class="gate-sparkle" style="top:46%;right:8%;font-size:15px;animation-delay:1.1s;">⋆</span>
              </div>

              <div class="gate-crest" aria-hidden="true">${I.logoMini}</div>
              <p class="gate-eyebrow">MEMORA • INTERACTIVE SAMPLE WEBSITE</p>
              <h1 class="gate-title">A Little Surprise Awaits You...</h1>
              <p class="gate-subtitle">
                Step inside and experience how a personalized website turns photos, wishes, animations, and gentle music into a moment they will never forget.
              </p>

              <div class="gate-preview-chips" aria-hidden="true">
                <span>${I.camera} 10 Photo Frames</span>
                <span>${I.clock} 4 Story Chapters</span>
                <span>${I.mail} Sealed Letter</span>
                <span>${I.music} Ambient Melody</span>
              </div>

              <button type="button" id="open-surprise-btn" class="btn btn-primary gate-open-btn">
                ${I.gift}
                Open Surprise
                ${I.sparkles}
              </button>
              <p class="gate-hint">Tip: You can switch moods and toggle gentle background music anytime inside.</p>
            </div>

            <!-- Opened Interactive Sample Experience -->
            <div id="sample-experience" ${state.opened ? "" : "hidden"}>
              <!-- Live Mood Switcher -->
              ${renderMoodSwitcher()}

              <!-- Sticky Chapter Toolbar with Scroll Progress Bar -->
              <div class="sample-toolbar sample-toolbar-pro" role="region" aria-label="Sample experience controls">
                <div class="sample-progress-track" aria-hidden="true">
                  <span id="sample-progress-fill" class="sample-progress-fill"></span>
                </div>
                <nav class="sample-chapter-nav" aria-label="Sample website chapters">
                  <button type="button" class="chapter-btn is-active" data-scroll-target="sec-welcome">Welcome</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-gallery">Gallery</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-timeline">Timeline</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-reasons">Notes</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-letter">Letter</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-wishes">Wishes</button>
                  <button type="button" class="chapter-btn" data-scroll-target="sec-surprise">Surprise</button>
                </nav>
                <div class="sample-toolbar-actions">
                  ${renderMusicButton()}
                  <button type="button" id="replay-gate-btn" class="btn btn-outline btn-sm sample-replay-btn">Replay Intro</button>
                </div>
              </div>

              <div class="sample-story-stack">
                <!-- 3. Upgraded Welcome Message + Milestone Strip + Live Counter -->
                <section id="sec-welcome" class="sample-card-section sample-welcome-message sample-reveal">
                  <span class="eyebrow eyebrow-pink">${I.heart} Sample Welcome Section</span>
                  <h2>Welcome To Your Little World</h2>
                  <p>
                    We created this tiny corner of the internet just to remind you how deeply appreciated you are. Every frame, every line, and every note ahead is a glimpse of how MEMORA arranges your own story into a one-of-a-kind digital keepsake.
                  </p>

                  <div class="sample-stats-strip">
                    <div class="sample-stat-item">
                      <strong>10</strong>
                      <span>Photo Frames</span>
                    </div>
                    <div class="sample-stat-item">
                      <strong>04</strong>
                      <span>Story Chapters</span>
                    </div>
                    <div class="sample-stat-item">
                      <strong>01</strong>
                      <span>Sealed Letter</span>
                    </div>
                    <div class="sample-stat-item">
                      <strong>∞</strong>
                      <span>Memories Kept</span>
                    </div>
                  </div>

                  <div class="sample-live-counter" aria-label="Sample milestone timer demonstration">
                    <span class="counter-caption">${I.sparkles} Live Milestone Counter Preview (Your Own Date Goes Here)</span>
                    <div class="counter-grid">
                      <div class="counter-box"><strong id="sc-days">365</strong><span>Days</span></div>
                      <div class="counter-box"><strong id="sc-hours">12</strong><span>Hours</span></div>
                      <div class="counter-box"><strong id="sc-mins">40</strong><span>Minutes</span></div>
                      <div class="counter-box"><strong id="sc-secs">00</strong><span>Seconds</span></div>
                    </div>
                  </div>
                </section>

                <!-- 4. Upgraded 10-Photo Gallery -->
                <section id="sec-gallery" class="sample-card-section sample-reveal">
                  <div class="section-header" style="margin-bottom:28px;">
                    <span class="eyebrow">${I.camera} Sample Photo Gallery</span>
                    <h2 class="section-title" style="font-size:clamp(1.95rem,3.6vw,2.85rem);">Moments Framed <span class="sample-grad-text">Just For You</span></h2>
                    <p class="section-subtitle">
                      Tap any illustrated placeholder frame to open the lightbox viewer with keyboard controls and Auto Slide playback.
                    </p>
                  </div>

                  <div class="gallery-filters" role="group" aria-label="Filter gallery placeholders">
                    <button type="button" class="filter-pill ${state.activeFilter === "all" ? "is-active" : ""}" data-filter="all">All 10 Frames</button>
                    <button type="button" class="filter-pill ${state.activeFilter === "highlights" ? "is-active" : ""}" data-filter="highlights">Highlights (3)</button>
                    <button type="button" class="filter-pill ${state.activeFilter === "moments" ? "is-active" : ""}" data-filter="moments">Moments (4)</button>
                    <button type="button" class="filter-pill ${state.activeFilter === "milestones" ? "is-active" : ""}" data-filter="milestones">Milestones (3)</button>
                  </div>

                  <div id="sample-gallery-grid" class="photo-gallery-grid">
                    ${renderGalleryGrid()}
                  </div>

                  <p class="gallery-explanation">
                    ✦ Your photos, your stories, your memories – everything is personalized just for you.
                  </p>
                </section>

                <!-- 5. Alternating Memorable Timeline -->
                <section id="sec-timeline" class="sample-card-section sample-reveal">
                  <div class="section-header" style="margin-bottom:42px;">
                    <span class="eyebrow eyebrow-gold">${I.clock} Memorable Timeline</span>
                    <h2 class="section-title" style="font-size:clamp(1.95rem,3.6vw,2.85rem);">Chapters Worth <span class="sample-grad-text">Reliving</span></h2>
                    <p class="section-subtitle">
                      Dates, firsts, favorite places, and milestones woven along a glowing timeline spine.
                    </p>
                  </div>
                  <div class="timeline-list timeline-alternating">
                    ${timelineHtml}
                  </div>
                </section>

                <!-- Bonus Interactive Touch: 3D Flip Cards -->
                <section id="sec-reasons" class="sample-card-section sample-reveal">
                  <div class="section-header" style="margin-bottom:32px;">
                    <span class="eyebrow eyebrow-pink">${I.heart} Interactive Keepsake Cards</span>
                    <h2 class="section-title" style="font-size:clamp(1.95rem,3.6vw,2.8rem);">Little Notes <span class="sample-grad-text">To Uncover</span></h2>
                    <p class="section-subtitle">
                      Tap each card below to flip it over — a playful way to hide sweet reminders or inside jokes inside your site.
                    </p>
                  </div>
                  <div id="reasons-flip-grid" class="reasons-flip-grid">
                    ${renderReasonsGrid()}
                  </div>
                </section>

                <!-- 6. Animated 3D Wax-Seal Envelope & Letter -->
                <section id="sec-letter" class="sample-card-section sample-reveal">
                  <div class="section-header" style="margin-bottom:30px;">
                    <span class="eyebrow eyebrow-pink">${I.mail} Personalized Letter</span>
                    <h2 class="section-title" style="font-size:clamp(1.95rem,3.6vw,2.85rem);">Words From <span class="sample-grad-text">The Heart</span></h2>
                    <p class="section-subtitle">
                      An animated wax-seal envelope moment that makes reading your letter feel truly unforgettable.
                    </p>
                  </div>

                  <div class="letter-stage">
                    <div id="envelope-closed" class="envelope-card envelope-visual-card" ${state.letterOpened ? "hidden" : ""}>
                      <div class="envelope-art">
                        <div class="env-back" aria-hidden="true"></div>
                        <div class="env-letter-peek" aria-hidden="true"></div>
                        <div class="env-flap" aria-hidden="true"></div>
                        <div class="env-front" aria-hidden="true"></div>
                        <button type="button" id="open-letter-btn" class="wax-seal-btn env-seal" aria-label="Break wax seal and open sample letter">
                          ${I.heart}
                        </button>
                      </div>
                      <h3 style="margin:22px 0 8px;font-family:var(--font-serif);font-size:1.78rem;">A Sealed Note Awaits You</h3>
                      <p style="margin:0 0 22px;color:var(--text-secondary);font-size:0.94rem;">Tap the crimson wax seal or the button below to unfold this sample letter.</p>
                      <button type="button" id="open-letter-cta" class="btn btn-gold btn-sm">Open Letter</button>
                    </div>

                    <article id="letter-opened" class="letter-paper letter-paper-pro" ${state.letterOpened ? "" : "hidden"}>
                      <div class="letter-paper-head">
                        <span>${I.sparkles} Sample Letter Preview</span>
                        <button type="button" id="letter-fast-btn" class="letter-mini-btn">Show Full Text</button>
                      </div>
                      <div id="letter-lines-wrap">
                        ${renderLetterLines()}
                      </div>
                      <p class="letter-signature letter-line ${state.letterFast ? "is-instant" : ""}" style="--line-delay:660ms;">With warmth, always</p>
                      <div class="letter-paper-actions">
                        <button type="button" id="close-letter-btn" class="btn btn-outline btn-sm">Fold Letter Back</button>
                      </div>
                    </article>
                  </div>
                </section>

                <!-- 7. Upgraded Wishes Wall with Heart Reactions -->
                <section id="sec-wishes" class="sample-card-section sample-reveal">
                  <div class="section-header" style="margin-bottom:30px;">
                    <span class="eyebrow">${I.sparkles} Wishes Wall</span>
                    <h2 class="section-title" style="font-size:clamp(1.95rem,3.6vw,2.85rem);">Beautiful Wishes <span class="sample-grad-text">All In One Place</span></h2>
                    <p class="section-subtitle">
                      Tap the heart on any card to react, or add a temporary demo wish to see how friends &amp; family notes look.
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

                <!-- 9. Showstopping Final Surprise Reveal -->
                <section id="sec-surprise" class="sample-card-section final-surprise-card sample-reveal">
                  <span class="eyebrow eyebrow-gold">${I.gift} Grand Finale</span>
                  <h2 class="section-title" style="font-size:clamp(2rem,4vw,3.1rem);margin-bottom:14px;">One Last <span class="sample-grad-text">Surprise</span></h2>
                  <p class="section-subtitle" style="max-width:560px;margin:0 auto 28px;">
                    Every MEMORA website ends with an emotional closing reveal designed to leave a lasting smile.
                  </p>

                  <div id="final-before" ${state.finalRevealed ? "hidden" : ""}>
                    <div class="gift-box-preview" aria-hidden="true">${I.gift}</div>
                    <button type="button" id="reveal-final-btn" class="btn btn-gold btn-lg">
                      ${I.sparkles}
                      Reveal Final Message
                    </button>
                  </div>

                  <div id="final-revealed" class="final-revealed-box" ${state.finalRevealed ? "" : "hidden"}>
                    <div class="final-crest" aria-hidden="true">${I.logoMini}</div>
                    <h3>You Are Deeply Cherished</h3>
                    <p>
                      Thank you for experiencing this MEMORA demo. Imagine the person you love reading <em>their</em> name, seeing <em>their</em> favorite photos, flipping hidden notes, hearing gentle music, and unlocking <em>your</em> message at the end of a link made solely for them.
                    </p>
                    <div class="final-cta-row">
                      <a href="#/packages" class="btn btn-primary btn-lg">
                        Order Your Own Website — ₹699
                        ${I.arrowRight}
                      </a>
                      <a
                        href="${brand.whatsappBaseUrl}?text=${encodeURIComponent("Hi MEMORA! I just explored your sample website and would love to order a personalized one.")}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-whatsapp btn-lg"
                      >
                        ${I.messageCircle} Chat on WhatsApp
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

  function stopSlideshow() {
    state.slideshowActive = false;
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
  }

  function startSlideshow() {
    stopSlideshow();
    state.slideshowActive = true;
    slideshowTimer = setInterval(() => {
      if (state.lightboxIndex === null) {
        stopSlideshow();
        return;
      }
      state.lightboxIndex = (state.lightboxIndex + 1) % samplePhotos.length;
      updateLightbox();
    }, 2600);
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

  function bindWishLikes() {
    document.querySelectorAll("[data-like-wish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-like-wish"));
        const w = state.wishes[idx];
        if (!w) return;
        w.liked = !w.liked;
        w.likes = Math.max(0, (w.likes || 0) + (w.liked ? 1 : -1));
        if (w.liked) {
          const r = btn.getBoundingClientRect();
          burstSparkles(r.left + r.width / 2, r.top + r.height / 2, 10);
        }
        const grid = document.getElementById("sample-wishes-grid");
        if (grid) {
          grid.innerHTML = renderWishesGrid();
          bindWishLikes();
        }
      });
    });
  }

  function bindFlipCards() {
    document.querySelectorAll("[data-flip-card]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = btn.getAttribute("data-flip-card");
        if (state.flippedCards.has(num)) {
          state.flippedCards.delete(num);
          btn.classList.remove("is-flipped");
          btn.setAttribute("aria-pressed", "false");
        } else {
          state.flippedCards.add(num);
          btn.classList.add("is-flipped");
          btn.setAttribute("aria-pressed", "true");
          const r = btn.getBoundingClientRect();
          burstSparkles(r.left + r.width / 2, r.top + r.height / 2, 8);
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
    const slideBtn = document.getElementById("lightbox-slideshow");
    const backdrop = document.getElementById("sample-lightbox");

    const close = () => {
      stopSlideshow();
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
    if (slideBtn) {
      slideBtn.addEventListener("click", () => {
        if (state.slideshowActive) {
          stopSlideshow();
        } else {
          startSlideshow();
        }
        updateLightbox();
      });
    }
  }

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

  let sampleRevealObs = null;
  function initSampleReveals() {
    const els = Array.from(document.querySelectorAll(".sample-reveal"));
    if (!els.length) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (sampleRevealObs) sampleRevealObs.disconnect();
    sampleRevealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("is-visible");
            sampleRevealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );
    els.forEach((el) => sampleRevealObs.observe(el));
    const sweep = () => {
      els.forEach((el) => {
        if (el.getBoundingClientRect().top < (window.innerHeight || 800) + 120) {
          el.classList.add("is-visible");
        }
      });
    };
    requestAnimationFrame(sweep);
    setTimeout(sweep, 450);
    setTimeout(() => els.forEach((el) => el.classList.add("is-visible")), 1800);
  }

  function initScrollTracking() {
    // Reading progress bar
    const updateProgress = () => {
      const fill = document.getElementById("sample-progress-fill");
      const exp = document.getElementById("sample-experience");
      if (!fill || !exp || exp.hidden) return;
      const rect = exp.getBoundingClientRect();
      const total = Math.max(1, exp.offsetHeight - window.innerHeight);
      const passed = Math.min(total, Math.max(0, -rect.top));
      fill.style.width = `${((passed / total) * 100).toFixed(1)}%`;
    };
    if (!progressBound) {
      progressBound = true;
      window.addEventListener("scroll", updateProgress, { passive: true });
    }
    updateProgress();

    // Auto-active chapter pill via IntersectionObserver
    if (chapterObserver) chapterObserver.disconnect();
    const sections = document.querySelectorAll(".sample-card-section[id]");
    const chapterBtns = document.querySelectorAll("[data-scroll-target]");
    if (!sections.length || !("IntersectionObserver" in window)) return;

    chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            chapterBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-scroll-target") === id));
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
    );
    sections.forEach((s) => chapterObserver.observe(s));
  }

  function initLiveSampleCounter() {
    if (counterTimer) {
      clearInterval(counterTimer);
      counterTimer = null;
    }
    const baseMs = Date.now() - (365 * 86400 + 12 * 3600 + 40 * 60) * 1000;
    const tickCounter = () => {
      const dEl = document.getElementById("sc-days");
      if (!dEl) {
        if (counterTimer) clearInterval(counterTimer);
        return;
      }
      const diffSec = Math.floor((Date.now() - baseMs) / 1000);
      const days = Math.floor(diffSec / 86400);
      const hours = Math.floor((diffSec % 86400) / 3600);
      const mins = Math.floor((diffSec % 3600) / 60);
      const secs = diffSec % 60;
      dEl.textContent = String(days);
      const hEl = document.getElementById("sc-hours");
      const mEl = document.getElementById("sc-mins");
      const sEl = document.getElementById("sc-secs");
      if (hEl) hEl.textContent = String(hours).padStart(2, "0");
      if (mEl) mEl.textContent = String(mins).padStart(2, "0");
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");
    };
    tickCounter();
    counterTimer = setInterval(tickCounter, 1000);
  }

  function mount() {
    const scope = document.getElementById("sample-theme-scope");
    const gate = document.getElementById("sample-gate");
    const exp = document.getElementById("sample-experience");
    const openBtn = document.getElementById("open-surprise-btn");
    const replayBtn = document.getElementById("replay-gate-btn");

    // Live mood switcher
    document.querySelectorAll("[data-set-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMood = btn.getAttribute("data-set-mood");
        state.mood = nextMood;
        if (scope) scope.setAttribute("data-sample-mood", nextMood);
        document.querySelectorAll("[data-set-mood]").forEach((b) => {
          const active = b.getAttribute("data-set-mood") === nextMood;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        showToast(`Switched sample mood: ${btn.textContent.trim()}`);
      });
    });

    if (openBtn && gate && exp) {
      openBtn.addEventListener("click", () => {
        const rect = openBtn.getBoundingClientRect();
        burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 32);
        state.opened = true;
        gate.hidden = true;
        exp.hidden = false;
        showToast("Surprise opened! Explore each chapter or switch moods.");
        initSampleReveals();
        initScrollTracking();
        initLiveSampleCounter();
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

    // Music toggle (synced across global event)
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

    // Keyboard controls for Lightbox
    if (!keyListenerBound) {
      keyListenerBound = true;
      document.addEventListener("keydown", (e) => {
        if (state.lightboxIndex === null) return;
        if (e.key === "Escape") {
          stopSlideshow();
          state.lightboxIndex = null;
          updateLightbox();
        } else if (e.key === "ArrowRight") {
          state.lightboxIndex = (state.lightboxIndex + 1) % samplePhotos.length;
          updateLightbox();
        } else if (e.key === "ArrowLeft") {
          state.lightboxIndex = (state.lightboxIndex - 1 + samplePhotos.length) % samplePhotos.length;
          updateLightbox();
        }
      });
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
    bindFlipCards();
    bindWishLikes();

    // Animated envelope / letter reveal
    const envClosed = document.getElementById("envelope-closed");
    const letterOpened = document.getElementById("letter-opened");
    const openLetter = () => {
      if (envClosed) envClosed.classList.add("is-opening");
      const seal = document.getElementById("open-letter-btn");
      if (seal) {
        const r = seal.getBoundingClientRect();
        burstSparkles(r.left + r.width / 2, r.top + r.height / 2, 18);
      }
      setTimeout(() => {
        state.letterOpened = true;
        state.letterFast = false;
        if (envClosed) {
          envClosed.classList.remove("is-opening");
          envClosed.hidden = true;
        }
        const wrap = document.getElementById("letter-lines-wrap");
        if (wrap) wrap.innerHTML = renderLetterLines();
        if (letterOpened) letterOpened.hidden = false;
      }, prefersReducedMotion() ? 10 : 380);
    };
    const openLetterBtn = document.getElementById("open-letter-btn");
    const openLetterCta = document.getElementById("open-letter-cta");
    const closeLetterBtn = document.getElementById("close-letter-btn");
    const fastBtn = document.getElementById("letter-fast-btn");
    if (openLetterBtn) openLetterBtn.addEventListener("click", openLetter);
    if (openLetterCta) openLetterCta.addEventListener("click", openLetter);
    if (fastBtn) {
      fastBtn.addEventListener("click", () => {
        state.letterFast = true;
        document.querySelectorAll(".letter-line").forEach((el) => el.classList.add("is-instant"));
        fastBtn.hidden = true;
      });
    }
    if (closeLetterBtn) {
      closeLetterBtn.addEventListener("click", () => {
        state.letterOpened = false;
        state.letterFast = false;
        if (letterOpened) letterOpened.hidden = true;
        if (envClosed) envClosed.hidden = false;
        if (fastBtn) fastBtn.hidden = false;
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
        state.wishes.unshift({ quote, author: `${author} — Demo Preview`, likes: 1, liked: true });
        wishesGrid.innerHTML = renderWishesGrid();
        bindWishLikes();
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
        const burstY = Math.max(120, Math.min(window.innerHeight - 120, rect.top));
        burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
        setTimeout(() => burstSparkles(window.innerWidth * 0.35, burstY, 22), 180);
        setTimeout(() => burstSparkles(window.innerWidth * 0.65, burstY, 22), 320);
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

    if (state.opened) {
      initSampleReveals();
      initScrollTracking();
      initLiveSampleCounter();
    }
    if (state.lightboxIndex !== null) updateLightbox();
  }

  return { render, mount };
})();
