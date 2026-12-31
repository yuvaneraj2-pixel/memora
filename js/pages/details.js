/* ==========================================================================
   MEMORA — All Details & FAQ Page
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.details = (() => {
  const { detailSections, faqs } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;
  const { escapeHtml } = window.MEMORA_CORE;

  function render() {
    const jumpPills = detailSections
      .map(
        (sec) =>
          `<button type="button" class="details-jump-pill" data-detail-target="${sec.id}">${escapeHtml(sec.title)}</button>`
      )
      .join("");

    const cardsHtml = detailSections
      .map(
        (sec, idx) => `
        <article id="${sec.id}" class="glass-card detail-card reveal" style="--reveal-delay:${(idx % 2) * 70}ms;">
          <div class="detail-card-head">
            <div class="feature-icon">${I[sec.icon] || I.sparkles}</div>
            <h3>${escapeHtml(sec.title)}</h3>
          </div>
          ${sec.body}
        </article>
      `
      )
      .join("");

    const faqsHtml = faqs
      .map(
        (item, idx) => `
        <div class="faq-item ${idx === 0 ? "is-open" : ""}">
          <button
            type="button"
            class="faq-trigger"
            aria-expanded="${idx === 0 ? "true" : "false"}"
            aria-controls="faq-panel-${idx}"
          >
            <span>${escapeHtml(item.q)}</span>
            <span class="faq-chevron">${I.chevronDown}</span>
          </button>
          <div id="faq-panel-${idx}" class="faq-panel">
            <div class="faq-panel-inner">
              <p>${escapeHtml(item.a)}</p>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    return `
      <div class="page-view">
        <section class="section">
          <div class="container">
            <div class="section-header reveal" style="margin-bottom:32px;">
              <span class="eyebrow">${I.sparkles} Complete Studio Guide</span>
              <h1 class="section-title">All <span class="gradient-text">Details</span></h1>
              <p class="section-subtitle">
                Everything you might want to know about MEMORA — packages, extra photos, delivery, revisions, privacy, and how we craft your personalized surprise website.
              </p>
            </div>

            <div class="details-jump-pills" role="navigation" aria-label="Jump to detail section">
              ${jumpPills}
            </div>

            <div class="details-grid">
              ${cardsHtml}
            </div>

            <div class="section-header reveal" style="margin:26px auto 34px;">
              <span class="eyebrow eyebrow-gold">${I.heart} Questions &amp; Answers</span>
              <h2 class="section-title">Frequently Asked <span class="gradient-text">Questions</span></h2>
            </div>

            <div class="faq-list" id="faq-accordion">
              ${faqsHtml}
            </div>

            <div style="text-align:center;margin-top:48px;">
              <a href="#/packages" class="btn btn-primary btn-lg">
                Ready to Order? View Packages ${I.arrowRight}
              </a>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function mount() {
    // Jump pills
    document.querySelectorAll("[data-detail-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-detail-target"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Accessible FAQ Accordion
    const items = document.querySelectorAll("#faq-accordion .faq-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  return { render, mount };
})();
