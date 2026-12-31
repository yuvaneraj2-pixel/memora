/* ==========================================================================
   MEMORA — Multi-Page Interactive Sample Experience
   6 Dedicated Pages with Real Routes, Distinct Layouts & Transitions:
     1. Home            (#/sample/home, #/sample, #/home)
     2. Our Story       (#/our-story, #/sample/our-story)
     3. Memories Gallery(#/gallery, #/sample/gallery)
     4. My Letter       (#/letter, #/sample/letter)
     5. Wishes          (#/wishes, #/sample/wishes)
     6. Special Surprise(#/surprise, #/sample/surprise)
   Zero real personal photos or invented real dates are used.
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.sample = (() => {
  const { samplePhotos, sampleTimeline, sampleReasons, sampleWishes, brand } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;
  const { escapeHtml, burstSparkles, showToast, music, prefersReducedMotion } = window.MEMORA_CORE;

  const NAV_PAGES = [
    { id: "home", route: "/sample/home", label: "Home", icon: "sparkles", desc: "Welcome & chapter guide" },
    { id: "story", route: "/our-story", label: "Our Story", icon: "clock", desc: "Interactive memory timeline" },
    { id: "gallery", route: "/gallery", label: "Gallery", icon: "camera", desc: "Masonry portfolio & viewer" },
    { id: "letter", route: "/letter", label: "My Letter", icon: "mail", desc: "3D wax-seal envelope letter" },
    { id: "wishes", route: "/wishes", label: "Wishes", icon: "heart", desc: "Styled cards & heart notes" },
    { id: "surprise", route: "/surprise", label: "Surprise", icon: "gift", desc: "Curtain reveal finale" }
  ];

  const MOODS = [
    { id: "romance", label: "Midnight Romance", swatch: "linear-gradient(135deg,#ff5fa2,#b892ff)" },
    { id: "gold", label: "Golden Celebration", swatch: "linear-gradient(135deg,#f4c97a,#c48b3b)" },
    { id: "aurora", label: "Aurora Friendship", swatch: "linear-gradient(135deg,#4fd1c5,#7f8cff)" }
  ];

  const state = {
    mood: "romance",
    welcomeEntered: false,
    activeFilter: "all",
    galleryLayout: "masonry", // masonry | album
    lightboxList: null,
    lightboxPos: null,
    slideshowActive: false,
    letterOpened: false,
    letterFast: false,
    surpriseRevealed: false,
    flippedCards: new Set(),
    wishes: sampleWishes.map((w) => ({ ...w, liked: false }))
  };

  let musicListenerBound = false;
  let keyListenerBound = false;
  let slideshowTimer = null;
  let counterTimer = null;
  let revealObserver = null;
  let touchStartX = null;
  let touchStartY = null;

  /* --------------------------------------------------------------------------
     Shared Sample Shell (Contextual Sub-Nav, Mood Pills, Demo Badge, Prev/Next)
     -------------------------------------------------------------------------- */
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
        <span class="music-btn-label">${playing ? "Pause" : "Music"}</span>
      </button>
    `;
  }

  function renderSampleSubnav(activeId) {
    const linksHtml = NAV_PAGES.map(
      (p) => `
      <a
        href="#${p.route}"
        class="mp-nav-link ${p.id === activeId ? "is-active" : ""}"
        aria-current="${p.id === activeId ? "page" : "false"}"
      >
        ${I[p.icon]}
        <span>${escapeHtml(p.label)}</span>
      </a>
    `
    ).join("");

    return `
      <div class="mp-subnav-wrap">
        <div class="container mp-subnav-inner">
          <a href="#/" class="mp-back-studio" aria-label="Back to MEMORA Showcase">
            ${I.arrowLeft}
            <span>MEMORA</span>
          </a>

          <nav class="mp-nav-rail" aria-label="Sample website pages">
            ${linksHtml}
          </nav>

          <div class="mp-subnav-right">
            ${renderMusicButton()}
          </div>
        </div>
      </div>
    `;
  }

  function renderMoodBar() {
    return `
      <div class="sample-mood-bar" role="group" aria-label="Switch sample visual mood">
        <span class="sample-mood-caption">${I.palette} Mood:</span>
        <div class="sample-mood-pills">
          ${MOODS.map(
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
          ).join("")}
        </div>
      </div>
    `;
  }

  function renderPageFooterNav(activeId) {
    const idx = NAV_PAGES.findIndex((p) => p.id === activeId);
    const prev = idx > 0 ? NAV_PAGES[idx - 1] : null;
    const next = idx >= 0 && idx < NAV_PAGES.length - 1 ? NAV_PAGES[idx + 1] : null;

    return `
      <nav class="mp-pager" aria-label="Sample page navigation">
        ${
          prev
            ? `<a href="#${prev.route}" class="mp-pager-card is-prev">
                <span class="mp-pager-dir">${I.arrowLeft} Previous Page</span>
                <strong>${escapeHtml(prev.label)}</strong>
                <span class="mp-pager-desc">${escapeHtml(prev.desc)}</span>
              </a>`
            : `<a href="#/" class="mp-pager-card is-prev">
                <span class="mp-pager-dir">${I.arrowLeft} Studio Home</span>
                <strong>Back to MEMORA</strong>
                <span class="mp-pager-desc">Pricing, themes &amp; ordering</span>
              </a>`
        }

        <a href="#/sample/home" class="mp-pager-home" aria-label="Back to Sample Home">
          ${I.sparkles}
          <span>Sample Home</span>
        </a>

        ${
          next
            ? `<a href="#${next.route}" class="mp-pager-card is-next">
                <span class="mp-pager-dir">Next Page ${I.arrowRight}</span>
                <strong>${escapeHtml(next.label)}</strong>
                <span class="mp-pager-desc">${escapeHtml(next.desc)}</span>
              </a>`
            : `<a href="#/packages" class="mp-pager-card is-next is-cta">
                <span class="mp-pager-dir">Ready for Yours? ${I.arrowRight}</span>
                <strong>Order — ₹699</strong>
                <span class="mp-pager-desc">Create your own unique website</span>
              </a>`
        }
      </nav>
    `;
  }

  function renderShell(activeId, bodyHtml) {
    return `
      <div class="page-view sample-theme-scope mp-page-scope" id="sample-theme-scope" data-sample-mood="${state.mood}" data-sample-page="${activeId}">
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

        ${renderSampleSubnav(activeId)}

        <div class="mp-stage mp-stage-${activeId}">
          <div class="mp-atmo" aria-hidden="true"></div>
          <div class="container mp-container">
            ${bodyHtml}
            ${renderPageFooterNav(activeId)}
          </div>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     PAGE 1 — SAMPLE HOME (#/sample/home, #/sample, #/home)
     -------------------------------------------------------------------------- */
  function renderSampleHome() {
    const chapterCards = [
      {
        id: "story",
        route: "/our-story",
        num: "01",
        title: "Our Story",
        subtitle: "Interactive Timeline",
        text: "A glowing vertical timeline of chapters, milestone dates, and photo cards.",
        icon: "clock",
        preview: `
          <div class="mp-prev-tl">
            <span></span><span></span><span></span>
          </div>
        `
      },
      {
        id: "gallery",
        route: "/gallery",
        num: "02",
        title: "Memories Gallery",
        subtitle: "Masonry & Lightbox",
        text: "Mixed portrait & landscape scrapbook gallery with swipeable full-screen viewing.",
        icon: "camera",
        preview: `
          <div class="mp-prev-masonry">
            <i class="tall"></i><i class="wide"></i><i class="sq"></i><i class="sm"></i>
          </div>
        `
      },
      {
        id: "letter",
        route: "/letter",
        num: "03",
        title: "My Letter",
        subtitle: "3D Wax-Seal Envelope",
        text: "Break the wax seal to read a heartfelt letter on tactile luxury paper.",
        icon: "mail",
        preview: `
          <div class="mp-prev-env">
            <div class="mp-prev-seal">${I.heart}</div>
          </div>
        `
      },
      {
        id: "wishes",
        route: "/wishes",
        num: "04",
        title: "Wishes",
        subtitle: "Curated Message Cards",
        text: "Individually styled wish cards with heart reactions and a demo composer.",
        icon: "heart",
        preview: `
          <div class="mp-prev-wishes">
            <i>“Always…”</i><i>“Grateful…”</i>
          </div>
        `
      },
      {
        id: "surprise",
        route: "/surprise",
        num: "05",
        title: "Special Surprise",
        subtitle: "Curtain & Gift Reveal",
        text: "A hidden grand finale revealed only when the visitor opens the gift.",
        icon: "gift",
        preview: `
          <div class="mp-prev-gift">${I.gift}</div>
        `
      }
    ];

    const cardsHtml = chapterCards
      .map(
        (c, i) => `
        <a href="#${c.route}" class="mp-chapter-card mp-reveal" style="--sr-delay:${i * 70}ms;">
          <div class="mp-chapter-preview mp-prev-${c.id}" aria-hidden="true">
            <span class="mp-chapter-num">${c.num}</span>
            ${c.preview}
          </div>
          <div class="mp-chapter-body">
            <span class="mp-chapter-kicker">${I[c.icon]} ${escapeHtml(c.subtitle)}</span>
            <h3>${escapeHtml(c.title)}</h3>
            <p>${escapeHtml(c.text)}</p>
            <span class="mp-chapter-go">Open Page ${I.arrowRight}</span>
          </div>
        </a>
      `
      )
      .join("");

    const body = `
      <!-- Welcome Screen Hero -->
      <section class="mp-welcome-hero">
        <div class="gate-orbit-ring gate-orbit-1" aria-hidden="true"></div>
        <div class="gate-orbit-ring gate-orbit-2" aria-hidden="true"></div>
        <div class="gate-sparkles" aria-hidden="true">
          <span class="gate-sparkle" style="top:14%;left:10%;font-size:18px;">✦</span>
          <span class="gate-sparkle" style="top:22%;right:12%;font-size:22px;animation-delay:0.8s;">✧</span>
          <span class="gate-sparkle" style="bottom:20%;left:16%;font-size:15px;animation-delay:1.5s;">✦</span>
          <span class="gate-sparkle" style="bottom:24%;right:14%;font-size:20px;animation-delay:0.4s;">♡</span>
        </div>

        <div class="gate-crest" aria-hidden="true">${I.logoMini}</div>
        <p class="gate-eyebrow">MEMORA • MULTI-PAGE SAMPLE EXPERIENCE</p>
        <h1 class="gate-title">A Little Universe of Memories</h1>
        <p class="gate-subtitle">
          A refined preview of how your personalized surprise website separates every chapter into its own unforgettable page — with smooth transitions, curated galleries, music, and a hidden finale.
        </p>

        <div class="mp-hero-actions">
          <a href="#/our-story" class="btn btn-primary btn-lg gate-open-btn" id="mp-explore-btn">
            ${I.sparkles}
            Start The Journey
            ${I.arrowRight}
          </a>
          <a href="#/gallery" class="btn btn-outline btn-lg">
            ${I.camera}
            Explore Gallery
          </a>
        </div>

        ${renderMoodBar()}

        <div class="sample-stats-strip mp-home-stats">
          <div class="sample-stat-item"><strong>06</strong><span>Dedicated Pages</span></div>
          <div class="sample-stat-item"><strong>10</strong><span>Photo Frames</span></div>
          <div class="sample-stat-item"><strong>04</strong><span>Story Chapters</span></div>
          <div class="sample-stat-item"><strong>∞</strong><span>Personalized Magic</span></div>
        </div>
      </section>

      <!-- Live Milestone Counter Preview -->
      <section class="mp-home-counter-wrap mp-reveal">
        <div class="sample-live-counter">
          <span class="counter-caption">${I.sparkles} Optional Live Milestone Counter (Your Own Date Goes Here)</span>
          <div class="counter-grid">
            <div class="counter-box"><strong id="sc-days">365</strong><span>Days</span></div>
            <div class="counter-box"><strong id="sc-hours">12</strong><span>Hours</span></div>
            <div class="counter-box"><strong id="sc-mins">40</strong><span>Minutes</span></div>
            <div class="counter-box"><strong id="sc-secs">00</strong><span>Seconds</span></div>
          </div>
        </div>
      </section>

      <!-- Visual Previews of Every Dedicated Page -->
      <section class="mp-home-explorer">
        <div class="section-header mp-reveal" style="margin-bottom:36px;">
          <span class="eyebrow eyebrow-gold">${I.sparkles} Explore Every Page</span>
          <h2 class="section-title" style="font-size:clamp(2rem,4vw,3rem);">Six Pages. <span class="sample-grad-text">One Unforgettable Story.</span></h2>
          <p class="section-subtitle">
            Each chapter opens its own dedicated page with its own mood, layout, and interactive experience — tap any card below or use the navigation bar above.
          </p>
        </div>

        <div class="mp-chapters-grid">
          ${cardsHtml}
        </div>
      </section>

      <!-- Mini Photo Strip Preview -->
      <section class="mp-home-strip mp-reveal">
        <div class="mp-strip-head">
          <div>
            <span class="eyebrow">${I.camera} Gallery Teaser</span>
            <h3>Curated Masonry Frames</h3>
          </div>
          <a href="#/gallery" class="btn btn-outline btn-sm">Open Full Gallery ${I.arrowRight}</a>
        </div>
        <div class="mp-teaser-frames">
          ${samplePhotos
            .slice(0, 4)
            .map(
              (p) => `
            <a href="#/gallery" class="mp-teaser-card" style="--ph-bg:${p.gradient};">
              ${I.camera}
              <span>YOUR PHOTO HERE</span>
              <small>${escapeHtml(p.caption)}</small>
            </a>
          `
            )
            .join("")}
        </div>
      </section>
    `;

    return renderShell("home", body);
  }

  /* --------------------------------------------------------------------------
     PAGE 2 — OUR STORY / TIMELINE (#/our-story)
     -------------------------------------------------------------------------- */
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

  function renderStoryPage() {
    const timelineHtml = sampleTimeline
      .map(
        (t, idx) => `
        <article class="timeline-item timeline-item-alt mp-story-item ${idx % 2 === 0 ? "is-left" : "is-right"} mp-reveal" style="--sr-delay:${idx * 90}ms;">
          <span class="timeline-node" aria-hidden="true">${I[t.icon] || I.sparkles}</span>
          <div class="timeline-card-inner mp-story-card">
            <div class="mp-story-photo" style="--ph-bg:${t.gradient};">
              ${I.camera}
              <span>YOUR PHOTO HERE</span>
              <small>${escapeHtml(t.photoLabel)}</small>
            </div>
            <div class="mp-story-copy">
              <div class="timeline-meta-row">
                <span class="timeline-date">${escapeHtml(t.date)} • ${escapeHtml(t.dateLabel)}</span>
                <span class="timeline-tag-pill">${escapeHtml(t.tag)}</span>
              </div>
              <h3>${escapeHtml(t.title)}</h3>
              <p>${escapeHtml(t.text)}</p>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    const body = `
      <header class="mp-page-header mp-reveal">
        <a href="#/sample/home" class="mp-crumb">${I.arrowLeft} Back to Sample Home</a>
        <span class="eyebrow eyebrow-gold">${I.clock} Page 02 • Our Story</span>
        <h1 class="section-title">Every Chapter, <span class="sample-grad-text">Beautifully Told</span></h1>
        <p class="section-subtitle">
          A dedicated storytelling page with connecting milestones, real customer dates (never invented), paired photo frames, and smooth scroll animations.
        </p>
      </header>

      <div class="mp-section-panel mp-story-panel">
        <div class="timeline-list timeline-alternating">
          ${timelineHtml}
        </div>
        <p class="mp-honest-note">
          ✦ Sample placeholders shown above — on your live website, every title, date, memory, and photograph comes strictly from your story.
        </p>
      </div>

      <section class="mp-section-panel mp-reveal" style="margin-top:34px;">
        <div class="section-header" style="margin-bottom:30px;">
          <span class="eyebrow eyebrow-pink">${I.heart} Interactive Keepsake Cards</span>
          <h2 class="section-title" style="font-size:clamp(1.85rem,3.4vw,2.6rem);">Little Notes <span class="sample-grad-text">To Uncover</span></h2>
          <p class="section-subtitle">Tap any card to flip it over and reveal a hidden reminder or inside joke.</p>
        </div>
        <div class="reasons-flip-grid">
          ${renderReasonsGrid()}
        </div>
      </section>
    `;

    return renderShell("story", body);
  }

  /* --------------------------------------------------------------------------
     PAGE 3 — MEMORIES / GALLERY (#/gallery) — MAJOR PRIORITY
     -------------------------------------------------------------------------- */
  function getFilteredPhotos() {
    if (state.activeFilter === "all") return samplePhotos;
    return samplePhotos.filter((p) => p.category === state.activeFilter);
  }

  function renderMasonryCard(photo, idx, total) {
    return `
      <button
        type="button"
        class="mp-masonry-card aspect-${photo.aspect} sample-photo-anim"
        style="--ph-delay:${idx * 45}ms; --card-ratio:${photo.ratio};"
        data-open-photo="${photo.id}"
        aria-label="Open photo ${String(idx + 1).padStart(2, "0")} of ${total}: ${escapeHtml(photo.caption)}"
      >
        <div class="mp-masonry-visual" style="--ph-bg:${photo.gradient};">
          <div class="mp-masonry-top">
            <span class="photo-frame-index">${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
            <span class="mp-album-badge">${escapeHtml(photo.album)}</span>
          </div>
          <div class="mp-masonry-center">
            <div class="photo-icon-ring">${I.camera}</div>
            <span class="photo-here-label">YOUR PHOTO HERE</span>
            <span class="photo-tap-hint">Tap to view full screen</span>
          </div>
          <span class="mp-frame-corner-deco" aria-hidden="true"></span>
          <span class="photo-placeholder-deco" aria-hidden="true"></span>
        </div>
        <div class="mp-masonry-caption">
          <strong>${escapeHtml(photo.caption)}</strong>
          <span>${escapeHtml(photo.sub)}</span>
        </div>
      </button>
    `;
  }

  function renderGalleryContent() {
    const list = getFilteredPhotos();
    if (state.galleryLayout === "album" && state.activeFilter === "all") {
      const albums = ["Highlights", "Moments", "Milestones"];
      return albums
        .map((albumName) => {
          const group = samplePhotos.filter((p) => p.album === albumName);
          return `
          <div class="mp-album-section">
            <div class="mp-album-head">
              <h3>${escapeHtml(albumName)}</h3>
              <span>${group.length} Frames</span>
            </div>
            <div class="mp-masonry-grid mp-masonry-album">
              ${group.map((p, i) => renderMasonryCard(p, samplePhotos.findIndex((x) => x.id === p.id), samplePhotos.length)).join("")}
            </div>
          </div>
        `;
        })
        .join("");
    }
    return `
      <div class="mp-masonry-grid">
        ${list.map((p, i) => renderMasonryCard(p, i, list.length)).join("")}
      </div>
    `;
  }

  function renderLightbox() {
    if (!state.lightboxList || state.lightboxPos === null) return "";
    const list = state.lightboxList;
    const pos = state.lightboxPos;
    const photo = list[pos];
    if (!photo) return "";
    const counter = `${String(pos + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;

    const thumbsHtml = list
      .map(
        (item, i) => `
        <button
          type="button"
          class="mp-lb-thumb ${i === pos ? "is-active" : ""}"
          data-lb-jump="${i}"
          style="--ph-bg:${item.gradient};"
          aria-label="View frame ${i + 1}: ${escapeHtml(item.caption)}"
        >
          <span>${String(i + 1).padStart(2, "0")}</span>
        </button>
      `
      )
      .join("");

    return `
      <div class="lightbox-modal mp-lightbox-backdrop" id="sample-lightbox" role="dialog" aria-modal="true" aria-label="Full-screen photo viewer">
        <div class="mp-lightbox-shell">
          <div class="mp-lb-topbar">
            <div class="mp-lb-meta-top">
              <span class="mp-lb-counter">${counter}</span>
              <span class="mp-album-badge">${escapeHtml(photo.album)}</span>
            </div>
            <div class="mp-lb-top-actions">
              <button type="button" class="btn btn-outline btn-sm mp-lb-slide-btn" id="lightbox-slideshow">
                ${state.slideshowActive ? "Pause Slide" : `${I.play} Auto Slide`}
              </button>
              <button type="button" class="lightbox-close mp-lb-close" id="lightbox-close-btn" aria-label="Close photo viewer">${I.close}</button>
            </div>
          </div>

          <div class="mp-lb-stage" id="mp-lb-stage">
            <button type="button" class="mp-lb-arrow is-prev" id="lightbox-prev" aria-label="Previous photo">${I.arrowLeft}</button>

            <div class="mp-lb-frame-wrap mp-lb-anim" style="--card-ratio:${photo.ratio};">
              <div class="mp-lb-visual" style="--ph-bg:${photo.gradient};">
                <div class="photo-icon-ring photo-icon-ring-lg">${I.camera}</div>
                <span class="photo-here-label" style="font-size:1.05rem;">YOUR PHOTO HERE</span>
                <span class="mp-lb-ratio-note">${escapeHtml(photo.aspect.toUpperCase())} FRAME • ${counter}</span>
                <span class="mp-lb-hint-sub">Faces &amp; original aspect ratios are always preserved</span>
              </div>
            </div>

            <button type="button" class="mp-lb-arrow is-next" id="lightbox-next" aria-label="Next photo">${I.arrowRight}</button>
          </div>

          <div class="mp-lb-caption-bar">
            <h3>${escapeHtml(photo.caption)}</h3>
            <p>${escapeHtml(photo.sub)} • Swipe on mobile or use ← / → arrow keys on desktop.</p>
          </div>

          <div class="mp-lb-thumbs" role="group" aria-label="Jump to photo">
            ${thumbsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderGalleryPage() {
    const body = `
      <header class="mp-page-header mp-reveal">
        <a href="#/sample/home" class="mp-crumb">${I.arrowLeft} Back to Sample Home</a>
        <span class="eyebrow">${I.camera} Page 03 • Memories Gallery</span>
        <h1 class="section-title">A Digital Scrapbook, <span class="sample-grad-text">Framed Like Art</span></h1>
        <p class="section-subtitle">
          Mixed portrait, tall, square, and wide landscape frames — click any photograph to launch the full-screen viewer with counter, thumbnails, keyboard arrows, and mobile swipe.
        </p>
      </header>

      <!-- Filter & Layout Switch Toolbar -->
      <div class="mp-gallery-controls mp-reveal">
        <div class="gallery-filters" style="margin-bottom:0;" role="group" aria-label="Filter gallery albums">
          <button type="button" class="filter-pill ${state.activeFilter === "all" ? "is-active" : ""}" data-filter="all">All Frames (10)</button>
          <button type="button" class="filter-pill ${state.activeFilter === "highlights" ? "is-active" : ""}" data-filter="highlights">Highlights (3)</button>
          <button type="button" class="filter-pill ${state.activeFilter === "moments" ? "is-active" : ""}" data-filter="moments">Moments (4)</button>
          <button type="button" class="filter-pill ${state.activeFilter === "milestones" ? "is-active" : ""}" data-filter="milestones">Milestones (3)</button>
        </div>

        <div class="mp-view-toggle" role="group" aria-label="Gallery view layout">
          <button type="button" class="mp-view-btn ${state.galleryLayout === "masonry" ? "is-active" : ""}" data-layout="masonry">Masonry</button>
          <button type="button" class="mp-view-btn ${state.galleryLayout === "album" ? "is-active" : ""}" data-layout="album">By Album</button>
        </div>
      </div>

      <div id="mp-gallery-root" class="mp-gallery-surface">
        ${renderGalleryContent()}
      </div>

      <p class="gallery-explanation" style="max-width:740px;">
        ✦ No fixed photo limit on real orders — whether you share 5, 15, 30, or 50+ photos, your gallery adapts automatically into albums and masonry rows without awkwardly cropping faces.
      </p>

      <div id="lightbox-root">${renderLightbox()}</div>
    `;

    return renderShell("gallery", body);
  }

  /* --------------------------------------------------------------------------
     PAGE 4 — MY LETTER (#/letter)
     -------------------------------------------------------------------------- */
  function renderLetterLines() {
    const lines = [
      "Dear You,",
      "If memories could glow like lanterns, yours would light up an entire night sky. I wanted to gather a quiet piece of our favorite moments in one place — somewhere you can return whenever you want a gentle reminder of how valued you truly are.",
      "Every single line on this textured page is crafted to feel calm, unhurried, and intimate — easy to read on a phone at midnight or a laptop years from now.",
      "In your real MEMORA website, every word here is replaced with your exact message, your own voice, your promises, and the feelings you want them to keep forever."
    ];
    return lines
      .map(
        (text, i) =>
          `<p class="letter-line ${state.letterFast ? "is-instant" : ""}" style="--line-delay:${i * 240}ms;">${escapeHtml(text)}</p>`
      )
      .join("");
  }

  function renderLetterPage() {
    const body = `
      <header class="mp-page-header mp-reveal">
        <a href="#/sample/home" class="mp-crumb">${I.arrowLeft} Back to Sample Home</a>
        <span class="eyebrow eyebrow-pink">${I.mail} Page 04 • My Letter</span>
        <h1 class="section-title">Words Kept <span class="sample-grad-text">Just For You</span></h1>
        <p class="section-subtitle">
          A quiet, dedicated reading room with an animated wax-seal envelope, tactile paper grain, handwritten accents, and smooth text reveal.
        </p>
      </header>

      <div class="mp-letter-room">
        <div id="envelope-closed" class="envelope-card envelope-visual-card mp-env-stage" ${state.letterOpened ? "hidden" : ""}>
          <div class="envelope-art">
            <div class="env-back" aria-hidden="true"></div>
            <div class="env-letter-peek" aria-hidden="true"></div>
            <div class="env-flap" aria-hidden="true"></div>
            <div class="env-front" aria-hidden="true"></div>
            <button type="button" id="open-letter-btn" class="wax-seal-btn env-seal" aria-label="Break wax seal and open my letter">
              ${I.heart}
            </button>
          </div>
          <h2 class="mp-env-title">A Sealed Letter Awaits You</h2>
          <p class="mp-env-sub">Tap the wax seal above or press the button below to unfold your personal letter.</p>
          <button type="button" id="open-letter-cta" class="btn btn-gold btn-lg">
            ${I.mail} Open My Letter
          </button>
        </div>

        <article id="letter-opened" class="letter-paper mp-letter-textured" ${state.letterOpened ? "" : "hidden"}>
          <span class="mp-corner mp-c-tl" aria-hidden="true"></span>
          <span class="mp-corner mp-c-tr" aria-hidden="true"></span>
          <span class="mp-corner mp-c-bl" aria-hidden="true"></span>
          <span class="mp-corner mp-c-br" aria-hidden="true"></span>

          <div class="letter-paper-head">
            <span>${I.sparkles} Personalized Letter • Sample</span>
            <button type="button" id="letter-fast-btn" class="letter-mini-btn">Show Full Text</button>
          </div>

          <h2 class="mp-letter-salutation">To Someone Unforgettable,</h2>

          <div id="letter-lines-wrap" class="mp-letter-body">
            ${renderLetterLines()}
          </div>

          <p class="letter-signature letter-line ${state.letterFast ? "is-instant" : ""}" style="--line-delay:920ms;">
            With warmth, always
          </p>

          <div class="letter-paper-actions">
            <button type="button" id="close-letter-btn" class="btn btn-outline btn-sm">Fold Letter Back</button>
            <a href="#/wishes" class="btn btn-primary btn-sm">Continue to Wishes ${I.arrowRight}</a>
          </div>
        </article>
      </div>
    `;

    return renderShell("letter", body);
  }

  /* --------------------------------------------------------------------------
     PAGE 5 — WISHES (#/wishes)
     -------------------------------------------------------------------------- */
  function renderWishesGrid() {
    return state.wishes
      .map(
        (w, i) => `
        <article class="mp-wish-card mp-wish-${w.style || "glass"} mp-reveal" style="--sr-delay:${(i % 3) * 70}ms;">
          <span class="mp-wish-ornament" aria-hidden="true">✦</span>
          <p class="mp-wish-quote">“${escapeHtml(w.quote)}”</p>
          <div class="wish-footer-row">
            <div>
              <strong class="wish-author">${escapeHtml(w.author)}</strong>
              ${w.role ? `<span class="mp-wish-role">${escapeHtml(w.role)}</span>` : ""}
            </div>
            <button
              type="button"
              class="wish-like-btn ${w.liked ? "is-liked" : ""}"
              data-like-wish="${i}"
              aria-pressed="${w.liked}"
              aria-label="${w.liked ? "Remove heart reaction" : "Send heart reaction"}"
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

  function renderWishesPage() {
    const body = `
      <header class="mp-page-header mp-reveal">
        <a href="#/sample/home" class="mp-crumb">${I.arrowLeft} Back to Sample Home</a>
        <span class="eyebrow">${I.heart} Page 05 • Wishes</span>
        <h1 class="section-title">Heartfelt Wishes, <span class="sample-grad-text">One Card at a Time</span></h1>
        <p class="section-subtitle">
          Collect notes from loved ones or dedicate a wall of individual keepsake quotes — each card styled uniquely instead of repeating the same template box.
        </p>
      </header>

      <div id="mp-wishes-grid" class="mp-wishes-grid">
        ${renderWishesGrid()}
      </div>

      <form id="demo-wish-form" class="wish-composer mp-wish-composer mp-reveal">
        <div class="mp-composer-head">
          <span class="eyebrow eyebrow-pink" style="margin-bottom:8px;">${I.sparkles} Interactive Preview</span>
          <h3>Add Your Own Demo Wish Card</h3>
          <p>Preview how a new message card appears instantly (kept in your browser session only).</p>
        </div>
        <div class="wish-composer-row">
          <input id="wish-name-input" class="form-control" type="text" placeholder="Your name" maxlength="40" aria-label="Wish author name" />
          <input id="wish-text-input" class="form-control" type="text" placeholder="Write a warm wish to preview…" maxlength="160" aria-label="Wish message" />
          <button type="submit" class="btn btn-primary btn-sm">Add Card</button>
        </div>
      </form>
    `;

    return renderShell("wishes", body);
  }

  /* --------------------------------------------------------------------------
     PAGE 6 — SPECIAL SURPRISE (#/surprise) — HIDDEN UNTIL CLICK
     -------------------------------------------------------------------------- */
  function renderSurprisePage() {
    const body = `
      <header class="mp-page-header mp-reveal">
        <a href="#/sample/home" class="mp-crumb">${I.arrowLeft} Back to Sample Home</a>
        <span class="eyebrow eyebrow-gold">${I.gift} Page 06 • Special Surprise</span>
        <h1 class="section-title">The Final <span class="sample-grad-text">Reveal</span></h1>
        <p class="section-subtitle">
          Every MEMORA website saves one heartfelt secret for the final page — kept hidden until the recipient chooses to open it.
        </p>
      </header>

      <div class="mp-curtain-stage ${state.surpriseRevealed ? "is-revealed" : ""}" id="mp-curtain-stage">
        <!-- Decorative velvet side curtains -->
        <div class="mp-curtain mp-curtain-left" aria-hidden="true"></div>
        <div class="mp-curtain mp-curtain-right" aria-hidden="true"></div>

        <!-- Locked/Hidden Gate State -->
        <div class="mp-surprise-closed" id="mp-surprise-closed" ${state.surpriseRevealed ? "hidden" : ""}>
          <div class="mp-gift-hero" aria-hidden="true">
            <div class="mp-gift-halo"></div>
            <div class="gift-box-preview mp-gift-lg">${I.gift}</div>
          </div>
          <h2>Something Special Waits Behind the Curtain</h2>
          <p>Take a breath, turn on the music if you’d like, and tap below to unveil the final message.</p>
          <button type="button" id="reveal-final-btn" class="btn btn-gold btn-lg gate-open-btn">
            ${I.sparkles}
            Open the Surprise
            ${I.gift}
          </button>
        </div>

        <!-- Revealed Finale State -->
        <div class="mp-surprise-open" id="mp-surprise-open" ${state.surpriseRevealed ? "" : "hidden"}>
          <div class="final-crest" aria-hidden="true">${I.logoMini}</div>
          <span class="eyebrow eyebrow-pink" style="margin-bottom:14px;">${I.heart} Surprise Unlocked</span>
          <h2 class="mp-final-heading">You Are Deeply Cherished</h2>
          <p class="mp-final-lead">
            Thank you for walking through every page of this MEMORA multi-page demo. Now imagine the person you love reading <em>their</em> name, exploring <em>their</em> photos, unsealing <em>your</em> letter, and unlocking this final reveal made exclusively for them.
          </p>

          <div class="mp-final-photo-spotlight">
            <div class="mp-final-photo-inner" style="--ph-bg:linear-gradient(145deg,#ff6da8 0%,#b892ff 52%,#f4c97a 100%);">
              ${I.camera}
              <span class="photo-here-label" style="font-size:0.9rem;">YOUR SPECIAL PHOTO HERE</span>
              <small>Signature closing keepsake frame</small>
            </div>
          </div>

          <div class="final-cta-row">
            <a href="#/packages" class="btn btn-primary btn-lg">
              Order Your Own Website — ₹699
              ${I.arrowRight}
            </a>
            <a
              href="${brand.whatsappBaseUrl}?text=${encodeURIComponent("Hi MEMORA! I explored the multi-page sample website and would love to order my own personalized site.")}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-whatsapp btn-lg"
            >
              ${I.messageCircle} Chat on WhatsApp
            </a>
            <button type="button" id="hide-final-btn" class="btn btn-outline">
              Replay Curtain
            </button>
          </div>
        </div>
      </div>
    `;

    return renderShell("surprise", body);
  }

  /* --------------------------------------------------------------------------
     Shared Lifecycle, Interactions & Cleanup
     -------------------------------------------------------------------------- */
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
      if (!state.lightboxList || state.lightboxPos === null) {
        stopSlideshow();
        return;
      }
      state.lightboxPos = (state.lightboxPos + 1) % state.lightboxList.length;
      updateLightbox();
    }, 2600);
  }

  function closeLightbox() {
    stopSlideshow();
    state.lightboxList = null;
    state.lightboxPos = null;
    document.body.style.overflow = "";
    const root = document.getElementById("lightbox-root");
    if (root) root.innerHTML = "";
  }

  function updateLightbox() {
    const root = document.getElementById("lightbox-root");
    if (!root) return;
    if (!state.lightboxList || state.lightboxPos === null) {
      closeLightbox();
      return;
    }
    document.body.style.overflow = "hidden";
    root.innerHTML = renderLightbox();

    const closeBtn = document.getElementById("lightbox-close-btn");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const slideBtn = document.getElementById("lightbox-slideshow");
    const backdrop = document.getElementById("sample-lightbox");
    const stage = document.getElementById("mp-lb-stage");

    const step = (delta) => {
      if (!state.lightboxList) return;
      const len = state.lightboxList.length;
      state.lightboxPos = (state.lightboxPos + delta + len) % len;
      updateLightbox();
    };

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeLightbox();
      });
    }
    if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => step(1));
    if (slideBtn) {
      slideBtn.addEventListener("click", () => {
        if (state.slideshowActive) stopSlideshow();
        else startSlideshow();
        updateLightbox();
      });
    }

    root.querySelectorAll("[data-lb-jump]").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        state.lightboxPos = Number(thumb.getAttribute("data-lb-jump"));
        updateLightbox();
      });
    });

    // Touch swipe navigation on mobile
    if (stage) {
      stage.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches.length) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      stage.addEventListener(
        "touchend",
        (e) => {
          if (touchStartX === null || !e.changedTouches.length) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          touchStartX = null;
          touchStartY = null;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            step(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
    }

    // Keep active thumbnail visible
    const activeThumb = root.querySelector(".mp-lb-thumb.is-active");
    if (activeThumb && activeThumb.scrollIntoView) {
      activeThumb.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }
  }

  function bindGalleryClicks() {
    document.querySelectorAll("[data-open-photo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-open-photo"));
        const currentList = state.activeFilter === "all" ? samplePhotos : getFilteredPhotos();
        const pos = currentList.findIndex((p) => p.id === id);
        if (pos >= 0) {
          state.lightboxList = currentList;
          state.lightboxPos = pos;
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
        const grid = document.getElementById("mp-wishes-grid");
        if (grid) {
          grid.innerHTML = renderWishesGrid();
          bindWishLikes();
          initSampleReveals();
        }
      });
    });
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
    if (label) label.textContent = playing ? "Pause" : "Music";
  }

  function initSampleReveals() {
    const els = Array.from(document.querySelectorAll(".mp-reveal"));
    if (!els.length) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );
    els.forEach((el) => revealObserver.observe(el));
    const sweep = () => {
      els.forEach((el) => {
        if (el.getBoundingClientRect().top < (window.innerHeight || 800) + 120) {
          el.classList.add("is-visible");
        }
      });
    };
    requestAnimationFrame(sweep);
    setTimeout(sweep, 380);
    setTimeout(() => els.forEach((el) => el.classList.add("is-visible")), 1400);
  }

  function initLiveSampleCounter() {
    if (counterTimer) {
      clearInterval(counterTimer);
      counterTimer = null;
    }
    const baseMs = Date.now() - (365 * 86400 + 12 * 3600 + 40 * 60) * 1000;
    const tick = () => {
      const dEl = document.getElementById("sc-days");
      if (!dEl) {
        if (counterTimer) clearInterval(counterTimer);
        return;
      }
      const diffSec = Math.floor((Date.now() - baseMs) / 1000);
      dEl.textContent = String(Math.floor(diffSec / 86400));
      const hEl = document.getElementById("sc-hours");
      const mEl = document.getElementById("sc-mins");
      const sEl = document.getElementById("sc-secs");
      if (hEl) hEl.textContent = String(Math.floor((diffSec % 86400) / 3600)).padStart(2, "0");
      if (mEl) mEl.textContent = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
      if (sEl) sEl.textContent = String(diffSec % 60).padStart(2, "0");
    };
    tick();
    counterTimer = setInterval(tick, 1000);
  }

  function mountShell() {
    const scope = document.getElementById("sample-theme-scope");

    // Center active mobile subnav pill smoothly
    const activePill = document.querySelector(".mp-nav-link.is-active");
    if (activePill && activePill.scrollIntoView) {
      activePill.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });
    }

    // Mood switcher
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
        showToast(`Switched mood: ${btn.textContent.trim()}`);
      });
    });

    // Music toggle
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

    // Keyboard navigation for lightbox
    if (!keyListenerBound) {
      keyListenerBound = true;
      document.addEventListener("keydown", (e) => {
        if (!state.lightboxList || state.lightboxPos === null) return;
        if (e.key === "Escape") {
          closeLightbox();
        } else if (e.key === "ArrowRight") {
          state.lightboxPos = (state.lightboxPos + 1) % state.lightboxList.length;
          updateLightbox();
        } else if (e.key === "ArrowLeft") {
          state.lightboxPos = (state.lightboxPos - 1 + state.lightboxList.length) % state.lightboxList.length;
          updateLightbox();
        }
      });
    }

    initSampleReveals();
  }

  function unmount() {
    stopSlideshow();
    if (counterTimer) {
      clearInterval(counterTimer);
      counterTimer = null;
    }
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (state.lightboxList) {
      state.lightboxList = null;
      state.lightboxPos = null;
      document.body.style.overflow = "";
    }
  }

  /* Page-specific mount handlers */
  function makePage(renderFn, mountFn) {
    return {
      render: renderFn,
      mount: () => {
        mountShell();
        if (typeof mountFn === "function") mountFn();
      },
      unmount
    };
  }

  const homePage = makePage(renderSampleHome, () => {
    initLiveSampleCounter();
  });

  const storyPage = makePage(renderStoryPage, () => {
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
          burstSparkles(r.left + r.width / 2, r.top + r.height / 2, 10);
        }
      });
    });
  });

  const galleryPage = makePage(renderGalleryPage, () => {
    const galleryRoot = document.getElementById("mp-gallery-root");
    const refreshGallery = () => {
      if (!galleryRoot) return;
      galleryRoot.innerHTML = renderGalleryContent();
      bindGalleryClicks();
    };

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeFilter = btn.getAttribute("data-filter");
        document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        refreshGallery();
      });
    });

    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.galleryLayout = btn.getAttribute("data-layout");
        document.querySelectorAll("[data-layout]").forEach((b) => b.classList.toggle("is-active", b === btn));
        refreshGallery();
      });
    });

    bindGalleryClicks();
  });

  const letterPage = makePage(renderLetterPage, () => {
    const envClosed = document.getElementById("envelope-closed");
    const letterOpened = document.getElementById("letter-opened");
    const openBtn = document.getElementById("open-letter-btn");
    const openCta = document.getElementById("open-letter-cta");
    const closeBtn = document.getElementById("close-letter-btn");
    const fastBtn = document.getElementById("letter-fast-btn");

    const openLetter = () => {
      if (envClosed) envClosed.classList.add("is-opening");
      const seal = openBtn || openCta;
      if (seal) {
        const r = seal.getBoundingClientRect();
        burstSparkles(r.left + r.width / 2, r.top + r.height / 2, 20);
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
        if (fastBtn) fastBtn.hidden = false;
      }, prefersReducedMotion() ? 10 : 400);
    };

    if (openBtn) openBtn.addEventListener("click", openLetter);
    if (openCta) openCta.addEventListener("click", openLetter);
    if (fastBtn) {
      fastBtn.addEventListener("click", () => {
        state.letterFast = true;
        document.querySelectorAll(".letter-line").forEach((el) => el.classList.add("is-instant"));
        fastBtn.hidden = true;
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        state.letterOpened = false;
        state.letterFast = false;
        if (letterOpened) letterOpened.hidden = true;
        if (envClosed) envClosed.hidden = false;
        if (fastBtn) fastBtn.hidden = false;
      });
    }
  });

  const wishesPage = makePage(renderWishesPage, () => {
    bindWishLikes();
    const form = document.getElementById("demo-wish-form");
    const grid = document.getElementById("mp-wishes-grid");
    if (form && grid) {
      form.addEventListener("submit", (e) => {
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
        state.wishes.unshift({
          quote,
          author,
          role: "Added in this session",
          style: "gold",
          likes: 1,
          liked: true
        });
        grid.innerHTML = renderWishesGrid();
        bindWishLikes();
        initSampleReveals();
        nameEl.value = "";
        textEl.value = "";
        showToast("Demo wish card added!");
      });
    }
  });

  const surprisePage = makePage(renderSurprisePage, () => {
    const stage = document.getElementById("mp-curtain-stage");
    const closed = document.getElementById("mp-surprise-closed");
    const open = document.getElementById("mp-surprise-open");
    const openBtn = document.getElementById("reveal-final-btn");
    const hideBtn = document.getElementById("hide-final-btn");

    if (openBtn && stage && closed && open) {
      openBtn.addEventListener("click", () => {
        const rect = openBtn.getBoundingClientRect();
        const burstY = Math.max(120, Math.min(window.innerHeight - 120, rect.top));
        burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
        setTimeout(() => burstSparkles(window.innerWidth * 0.3, burstY, 24), 160);
        setTimeout(() => burstSparkles(window.innerWidth * 0.7, burstY, 24), 320);
        state.surpriseRevealed = true;
        stage.classList.add("is-revealed");
        closed.hidden = true;
        open.hidden = false;
      });
    }

    if (hideBtn && stage && closed && open) {
      hideBtn.addEventListener("click", () => {
        state.surpriseRevealed = false;
        stage.classList.remove("is-revealed");
        open.hidden = true;
        closed.hidden = false;
      });
    }
  });

  // Expose all 6 dedicated page modules + default sample alias
  window.MEMORA_PAGES.sampleHome = homePage;
  window.MEMORA_PAGES.sampleStory = storyPage;
  window.MEMORA_PAGES.sampleGallery = galleryPage;
  window.MEMORA_PAGES.sampleLetter = letterPage;
  window.MEMORA_PAGES.sampleWishes = wishesPage;
  window.MEMORA_PAGES.sampleSurprise = surprisePage;

  return homePage;
})();
