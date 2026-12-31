/* ==========================================================================
   MEMORA — Contact Page
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.contact = (() => {
  const { brand } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;

  function render() {
    return `
      <div class="page-view">
        <section class="section">
          <div class="container">
            <div class="section-header reveal">
              <span class="eyebrow eyebrow-pink">${I.messageCircle} Let’s Talk</span>
              <h1 class="section-title">Contact <span class="gradient-text">MEMORA</span></h1>
              <p class="section-subtitle">
                Have a question, a dream theme in mind, or ready to surprise someone unforgettable? Reach out anytime — we’d love to help shape your story.
              </p>
            </div>

            <div class="contact-grid">
              <article class="glass-card contact-card reveal">
                <div class="feature-icon" style="background:rgba(37,211,102,0.16);color:#8af7c9;">${I.messageCircle}</div>
                <h3>Chat on WhatsApp</h3>
                <p style="margin:0;color:var(--text-secondary);font-size:0.95rem;">
                  The fastest way to discuss themes, delivery timing, custom photo counts, or optional password protection.
                </p>
                <div class="contact-big-value" style="color:#96f9c7;">${brand.whatsappDisplay}</div>
                <div style="display:flex;flex-wrap:wrap;gap:10px;">
                  <a
                    href="${brand.whatsappBaseUrl}?text=${encodeURIComponent("Hi MEMORA! I would love to discuss creating a personalized surprise website.")}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-whatsapp btn-lg"
                  >
                    ${I.messageCircle} Message on WhatsApp
                  </a>
                  <button type="button" id="copy-wa-num-btn" class="btn btn-outline btn-lg">
                    ${I.copy} Copy Number
                  </button>
                </div>
              </article>

              <article class="glass-card contact-card reveal" style="--reveal-delay:100ms;">
                <div class="feature-icon">${I.sparkles}</div>
                <h3>Start With the Order Form</h3>
                <p style="margin:0;color:var(--text-secondary);font-size:0.95rem;">
                  Already know the occasion and approximate photo count? Use our interactive calculator and enquiry form to send us every detail in one neatly formatted message.
                </p>
                <div class="contact-big-value">Starting at ₹699</div>
                <div style="display:flex;flex-wrap:wrap;gap:10px;">
                  <a href="#/packages" class="btn btn-primary btn-lg">
                    Open Order Enquiry ${I.arrowRight}
                  </a>
                  <a href="#/sample" class="btn btn-outline btn-lg">Explore Sample</a>
                </div>
              </article>
            </div>

            <div class="emotional-banner reveal" style="margin-top:46px;padding:54px 30px;">
              <h2 style="font-size:clamp(1.75rem,3.6vw,2.6rem);margin-bottom:12px;">Every Memory Deserves a Website.</h2>
              <p style="margin-bottom:22px;">Need more than 40 photos, a unique interactive surprise, or a custom deadline? Simply say hello on WhatsApp and we will craft a plan together.</p>
              <a href="#/details" class="btn btn-gold">Read All Details &amp; FAQs</a>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function mount() {
    const copyBtn = document.getElementById("copy-wa-num-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        window.MEMORA_CORE.copyText(brand.whatsappNumber);
      });
    }
  }

  return { render, mount };
})();
