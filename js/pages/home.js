/* ==========================================================================
   MEMORA — Page 1: Home Showcase
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.home = (() => {
  const { occasions, whyChoose } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;
  const ART = window.MEMORA_OCCASION_ART;

  function renderMockupContent(tab) {
    if (tab === "timeline") {
      return `
        <div class="mockup-panel">
          <p class="mockup-kicker">OUR JOURNEY • SAMPLE</p>
          <p class="mockup-script" style="font-size:2rem;">Chapters Together</p>
          <div class="mockup-timeline-mini">
            <div class="mockup-tl-item">
              <span class="mockup-tl-dot"></span>
              <div><strong>The First Hello</strong><span>Where the story quietly began</span></div>
            </div>
            <div class="mockup-tl-item">
              <span class="mockup-tl-dot" style="background:#ff5fa2;box-shadow:0 0 12px #ff5fa2;"></span>
              <div><strong>A Day To Remember</strong><span>Every photo &amp; caption personalized</span></div>
            </div>
            <div class="mockup-tl-item">
              <span class="mockup-tl-dot" style="background:#b892ff;box-shadow:0 0 12px #b892ff;"></span>
              <div><strong>Today &amp; Always</strong><span>One timeless shareable link</span></div>
            </div>
          </div>
        </div>
      `;
    }

    if (tab === "letter") {
      return `
        <div class="mockup-panel">
          <p class="mockup-kicker">SEALED WITH LOVE • SAMPLE</p>
          <p class="mockup-script" style="font-size:2rem;">A Note For You</p>
          <div class="mockup-letter-mini">
            “Some people enter your life and turn ordinary days into the memories you want to keep forever…”
          </div>
          <span class="btn btn-outline btn-sm" style="pointer-events:none;font-size:0.74rem;padding:8px 16px;">Tap wax seal in full demo</span>
        </div>
      `;
    }

    return `
      <div class="mockup-panel">
        <p class="mockup-kicker">PERSONALIZED SURPRISE WEBSITE</p>
        <p class="mockup-script">For Someone Special</p>
        <p class="mockup-copy">A glowing digital keepsake with your photos, story timeline, music, and heartfelt letter.</p>
        <div class="mockup-frames">
          <div class="mockup-frame">${I.camera}<span>YOUR PHOTO</span></div>
          <div class="mockup-frame">${I.heart}<span>YOUR PHOTO</span></div>
          <div class="mockup-frame">${I.sparkles}<span>YOUR PHOTO</span></div>
        </div>
      </div>
    `;
  }

  function render() {
    const occasionCards = occasions
      .map((item, idx) => `
        <article
          class="occasion-card ${item.wide ? "occasion-card-wide" : ""} reveal"
          style="--card-accent:${item.accent}; --card-art-bg:${item.artBg}; --reveal-delay:${(idx % 3) * 70}ms;"
        >
          <div class="occasion-art">
            ${ART[item.artKey]}
          </div>
          <div class="occasion-body">
            <h3>${item.title}</h3>
            <p>${item.description}</p>
            <a href="#/packages?occasion=${encodeURIComponent(item.query)}" class="occasion-link">
              Create this surprise ${I.arrowRight}
            </a>
          </div>
        </article>
      `)
      .join("");

    const featureCards = whyChoose
      .map((f, idx) => `
        <article
          class="feature-card ${f.wide ? "feature-card-last" : ""} reveal"
          style="--reveal-delay:${(idx % 4) * 60}ms;"
        >
          <div class="feature-icon">${I[f.icon]}</div>
          <div>
            <h3>${f.title}</h3>
            <p>${f.text}</p>
          </div>
        </article>
      `)
      .join("");

    return `
      <div class="page-view">
        <!-- HERO SECTION -->
        <section class="hero">
          <div class="container hero-grid">
            <div class="hero-content">
              <div class="hero-brand-pill">
                ${I.logoMini}
                <span>MEMORA • EVERY MEMORY DESERVES A WEBSITE</span>
              </div>
              <h1 class="hero-headline">
                <span class="hero-line">Your Memories.</span>
                <span class="hero-line">Your Story.</span>
                <span class="hero-line gradient-text">Your Own Little Website.</span>
              </h1>
              <p class="hero-subheadline">
                We turn your special moments into beautiful personalized websites that last forever.
              </p>
              <div class="hero-actions">
                <a href="#/sample" class="btn btn-primary btn-lg">
                  ${I.sparkles}
                  Explore Sample Website
                </a>
                <a href="#/packages" class="btn btn-outline btn-lg">
                  Create Your Own Website
                  ${I.arrowRight}
                </a>
              </div>
              <div class="hero-trust-row">
                <span class="hero-trust-item">${I.check} Starting at ₹699</span>
                <span class="hero-trust-item">${I.heart} 100% uniquely designed</span>
                <span class="hero-trust-item">${I.smartphone} Mobile-first experience</span>
              </div>
            </div>

            <!-- Animated Browser / Laptop Mockup -->
            <div class="hero-visual">
              <div class="mockup-float-badge badge-top-right">
                <span class="badge-dot"></span>
                <span>Live Interactive Demo Inside</span>
              </div>
              <div class="mockup-float-badge badge-bottom-left">
                ${I.music}
                <span>Optional Background Music</span>
              </div>

              <div class="laptop-shell">
                <div class="browser-mockup">
                  <div class="browser-chrome">
                    <div class="browser-dots" aria-hidden="true">
                      <span></span><span></span><span></span>
                    </div>
                    <div class="browser-url">
                      ${I.lock}
                      <span>your-story.memora.gift</span>
                    </div>
                  </div>
                  <div class="mockup-stage">
                    <div class="mockup-tabs" role="tablist" aria-label="Preview sample website tabs">
                      <button type="button" class="mockup-tab is-active" data-mockup-tab="welcome" role="tab" aria-selected="true">Welcome</button>
                      <button type="button" class="mockup-tab" data-mockup-tab="timeline" role="tab" aria-selected="false">Timeline</button>
                      <button type="button" class="mockup-tab" data-mockup-tab="letter" role="tab" aria-selected="false">Letter</button>
                    </div>
                    <div id="hero-mockup-panel">
                      ${renderMockupContent("welcome")}
                    </div>
                    <div class="mockup-footer-bar">
                      <span class="mockup-play-chip">${I.sparkles} MEMORA Studio Preview</span>
                      <span>One link • Forever</span>
                    </div>
                  </div>
                </div>
                <div class="laptop-base" aria-hidden="true"></div>
              </div>
            </div>
          </div>
        </section>

        <!-- WHAT CAN WE CREATE FOR YOU? -->
        <section class="section" id="occasions">
          <div class="container">
            <div class="section-header reveal">
              <span class="eyebrow">${I.sparkles} Bespoke Creations</span>
              <h2 class="section-title">What Can We Create <span class="gradient-text">For You?</span></h2>
              <p class="section-subtitle">
                Every milestone, every feeling, every relationship — crafted into a personal digital keepsake designed for any age group and any special occasion.
              </p>
            </div>
            <div class="occasions-grid">
              ${occasionCards}
            </div>
          </div>
        </section>

        <!-- NO TWO STORIES ARE THE SAME -->
        <section class="section" id="unique-designs">
          <div class="container">
            <div class="section-header reveal">
              <span class="eyebrow eyebrow-gold">${I.crown} Signature Craft</span>
              <h2 class="section-title">No Two Stories <span class="gradient-text">Are The Same.</span></h2>
              <p class="section-subtitle">
                Every person has a different story. Every memory is different. That’s why every MEMORA website is uniquely designed around your moments, your photos, your words, and your imagination.
              </p>
            </div>

            <div class="themes-showcase-grid">
              <!-- Preview 1: Romantic Dreamy -->
              <article class="theme-preview-card reveal">
                <div class="theme-canvas theme-romantic">
                  <span class="tp-top-tag">Dreamy • Script &amp; Velvet</span>
                  <div class="tp-heading">Always &amp; Forever</div>
                  <div class="tp-polaroids" aria-hidden="true">
                    <div class="tp-polaroid"><div class="tp-polaroid-inner">YOUR<br/>PHOTO</div></div>
                    <div class="tp-polaroid"><div class="tp-polaroid-inner">YOUR<br/>PHOTO</div></div>
                  </div>
                </div>
                <div class="tp-meta">
                  <h3>Romantic Dreamy Theme</h3>
                  <p>Soft blush, midnight plum, delicate script headings, tilted polaroid frames, and starry floating glow.</p>
                  <div class="tp-tags">
                    <span class="tp-tag">Anniversaries</span>
                    <span class="tp-tag">Love Stories</span>
                    <span class="tp-tag">Script Serif</span>
                  </div>
                </div>
              </article>

              <!-- Preview 2: Elegant Birthday -->
              <article class="theme-preview-card reveal" style="--reveal-delay:90ms;">
                <div class="theme-canvas theme-birthday">
                  <span class="tp-top-tag" style="background:rgba(244,201,122,0.2);color:#fae1b2;">Editorial • Black &amp; Gold</span>
                  <div class="tp-heading">Happy<br/>Birthday</div>
                  <div class="tp-arch-row" aria-hidden="true">
                    <div class="tp-arch">01</div>
                    <div class="tp-arch">✦</div>
                    <div class="tp-arch">03</div>
                  </div>
                </div>
                <div class="tp-meta">
                  <h3>Elegant Birthday Theme</h3>
                  <p>Candlelit obsidian, champagne gold borders, refined arched portraits, and timeless luxury typography.</p>
                  <div class="tp-tags">
                    <span class="tp-tag">Milestone Birthdays</span>
                    <span class="tp-tag">Luxury Gold</span>
                    <span class="tp-tag">Arch Layout</span>
                  </div>
                </div>
              </article>

              <!-- Preview 3: Beautiful Friendship -->
              <article class="theme-preview-card reveal" style="--reveal-delay:180ms;">
                <div class="theme-canvas theme-friendship">
                  <span class="tp-top-tag" style="background:rgba(86,214,210,0.22);color:#d8fffe;">Bright • Scrapbook Joy</span>
                  <div class="tp-heading">Our Best<br/>Chapters Together</div>
                  <div class="tp-stickers" aria-hidden="true">
                    <div class="tp-ticket">ROAD TRIP</div>
                    <div class="tp-ticket">BESTIES</div>
                    <div class="tp-ticket">MEMORIES</div>
                    <div class="tp-ticket">FOREVER</div>
                  </div>
                </div>
                <div class="tp-meta">
                  <h3>Beautiful Friendship Theme</h3>
                  <p>Fresh aurora teal, warm coral accents, upbeat bold typography, and playful scrapbook ticket cards.</p>
                  <div class="tp-tags">
                    <span class="tp-tag">Best Friends</span>
                    <span class="tp-tag">Farewells</span>
                    <span class="tp-tag">Scrapbook Grid</span>
                  </div>
                </div>
              </article>
            </div>

            <p class="uniqueness-statement reveal">
              “Your website won’t look like everyone else’s. It will be uniquely yours.”
            </p>
          </div>
        </section>

        <!-- WHY CHOOSE MEMORA -->
        <section class="section" id="why-memora">
          <div class="container">
            <div class="section-header reveal">
              <span class="eyebrow eyebrow-pink">${I.heart} The MEMORA Promise</span>
              <h2 class="section-title">Why Choose <span class="gradient-text">MEMORA?</span></h2>
              <p class="section-subtitle">
                Thoughtful design, heartfelt storytelling, and effortless mobile sharing — everything needed to make them pause, smile, and feel truly remembered.
              </p>
            </div>
            <div class="features-grid">
              ${featureCards}
            </div>
          </div>
        </section>

        <!-- YOUR MEMORIES. YOUR PRIVACY. -->
        <section class="section" id="privacy-feature">
          <div class="container privacy-grid">
            <div class="reveal">
              <span class="privacy-badge-optional">${I.shield} Optional Privacy Feature</span>
              <h2 class="section-title" style="margin-bottom:14px;">Your Memories.<br/><span class="gradient-text">Your Privacy.</span></h2>
              <p class="section-subtitle">
                Want your personalized surprise website to feel like a secret room only the two of you can enter? You can request optional password protection when ordering.
              </p>
              <ul class="privacy-points">
                <li>${I.check}<span>Perfect for deeply personal letters, anniversaries, and private family albums.</span></li>
                <li>${I.check}<span>Clean, welcoming lock screen crafted to match your website’s aesthetic.</span></li>
                <li>${I.check}<span>Real customer photographs are never reused on our public showcase.</span></li>
              </ul>
              <div class="privacy-security-note">
                <strong>Important Security Note:</strong> The interactive lock screen beside you is a <em>visual UI demonstration</em> only. A frontend-only password screen does not provide real security — for actual customer websites, we configure real privacy using proper server-side authentication or hosting-level access protection, without exposing passwords in public frontend code.
              </div>
            </div>

            <div class="vault-demo-card reveal" style="--reveal-delay:120ms;">
              <span class="vault-demo-chip">Interactive UI Demo</span>
              <div id="vault-lock-orb" class="vault-lock-orb">${I.lock}</div>
              <h3 class="vault-title">This little world is private.</h3>
              <p class="vault-subtitle">Enter any demo word below to preview the unlock animation.</p>

              <form id="vault-demo-form" class="vault-form" novalidate>
                <div class="vault-input-wrap">
                  <input
                    id="vault-demo-input"
                    class="vault-input"
                    type="password"
                    placeholder="Type anything to preview unlock…"
                    aria-label="Demo password field"
                    autocomplete="off"
                  />
                  <button
                    id="vault-eye-toggle"
                    class="vault-eye-btn"
                    type="button"
                    aria-label="Show password characters"
                  >${I.eye}</button>
                </div>
                <button type="submit" class="btn btn-primary btn-full">
                  ${I.unlock}
                  Unlock Memories (Demo)
                </button>
                <div id="vault-demo-feedback" class="vault-feedback" aria-live="polite"></div>
              </form>

              <div id="vault-unlocked-box" class="vault-unlocked-box" hidden>
                <h4>Welcome inside your memories ✦</h4>
                <p>This preview shows how smoothly the gate opens. On live protected websites, real verification happens securely on the server or host level.</p>
                <button type="button" id="vault-relock-btn" class="btn btn-outline btn-sm">
                  ${I.lock} Lock Preview Again
                </button>
              </div>

              <p class="vault-hint-text">No real password is stored in this demo page.</p>
            </div>
          </div>
        </section>

        <!-- EMOTIONAL BANNER -->
        <section class="section-tight">
          <div class="container">
            <div class="emotional-banner reveal">
              <span class="eyebrow eyebrow-gold" style="margin-bottom:20px;">${I.sparkles} Experience It Yourself</span>
              <h2>One Link. <span class="gradient-text">A Thousand Memories.</span> A Lifetime of Feelings.</h2>
              <p>Step inside our live interactive sample website and feel how your own photos, story, and wishes can come alive.</p>
              <a href="#/sample" class="btn btn-gold btn-lg">
                ${I.sparkles}
                Explore Sample Website
                ${I.arrowRight}
              </a>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function mount() {
    // Hero mockup tabs
    const panel = document.getElementById("hero-mockup-panel");
    const tabs = document.querySelectorAll("[data-mockup-tab]");
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-mockup-tab");
        tabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        if (panel) panel.innerHTML = renderMockupContent(key);
      });
    });

    // Interactive Privacy Vault UI Demo (no real password hardcoded anywhere)
    const form = document.getElementById("vault-demo-form");
    const input = document.getElementById("vault-demo-input");
    const eyeBtn = document.getElementById("vault-eye-toggle");
    const feedback = document.getElementById("vault-demo-feedback");
    const orb = document.getElementById("vault-lock-orb");
    const unlockedBox = document.getElementById("vault-unlocked-box");
    const relockBtn = document.getElementById("vault-relock-btn");

    if (eyeBtn && input) {
      eyeBtn.addEventListener("click", () => {
        const isPass = input.type === "password";
        input.type = isPass ? "text" : "password";
        eyeBtn.innerHTML = isPass ? I.eyeOff : I.eye;
        eyeBtn.setAttribute("aria-label", isPass ? "Hide password characters" : "Show password characters");
      });
    }

    if (form && input && feedback && orb && unlockedBox) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!input.value.trim()) {
          feedback.textContent = "Please enter any demo phrase to preview the unlock animation.";
          input.focus();
          return;
        }
        feedback.textContent = "";
        form.hidden = true;
        unlockedBox.hidden = false;
        orb.classList.add("is-unlocked");
        orb.innerHTML = I.unlock;
        const rect = orb.getBoundingClientRect();
        window.MEMORA_CORE.burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      });
    }

    if (relockBtn && form && input && orb && unlockedBox) {
      relockBtn.addEventListener("click", () => {
        input.value = "";
        input.type = "password";
        if (eyeBtn) eyeBtn.innerHTML = I.eye;
        unlockedBox.hidden = true;
        form.hidden = false;
        orb.classList.remove("is-unlocked");
        orb.innerHTML = I.lock;
      });
    }
  }

  return { render, mount };
})();
