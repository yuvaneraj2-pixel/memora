/* ==========================================================================
   MEMORA — Page 3: Packages & Order Enquiry
   ========================================================================== */

window.MEMORA_PAGES = window.MEMORA_PAGES || {};

window.MEMORA_PAGES.packages = (() => {
  const { brand, packageFeatures, photoTiers, orderSteps, occasionOptions, themeOptions } = window.MEMORA_DATA;
  const I = window.MEMORA_ICONS;
  const { formatINR, escapeHtml, copyText, showToast } = window.MEMORA_CORE;

  let selectedTierId = "1-10";

  function getTier(id) {
    return photoTiers.find((t) => t.id === id) || photoTiers[0];
  }

  function buildWhatsAppMessage(values, tier, total) {
    const lines = [
      "Hi MEMORA! I would like to enquire about a personalized surprise website.",
      "",
      `• Name: ${values.name}`,
      `• Occasion: ${values.occasion}`,
      `• Preferred Theme: ${values.theme}`,
      `• Number of Photos: ${tier.label}`,
      `• Estimated Total: ${formatINR(total)} (₹699 base${tier.extra > 0 ? ` + ${formatINR(tier.extra)} extra photos` : ""})`,
      `• Optional Password Protection: ${values.passwordProtection ? "Yes, interested" : "Not needed / Undecided"}`,
      `• Contact Details: ${values.contact}`
    ];
    if (values.notes) {
      lines.push(`• Special Requirements: ${values.notes}`);
    }
    return lines.join("\n");
  }

  function render(params = {}) {
    const preOccasion = params.occasion || "";
    const tier = getTier(selectedTierId);
    const total = brand.basePrice + tier.extra;

    const featuresHtml = packageFeatures
      .map((f) => `<li>${I.check}<span>${escapeHtml(f)}</span></li>`)
      .join("");

    const addonRowsHtml = photoTiers
      .filter((t) => t.extra > 0)
      .map(
        (t) => `
        <button
          type="button"
          class="addon-row ${t.id === selectedTierId ? "is-selected" : ""}"
          data-select-tier="${t.id}"
          style="width:100%;text-align:left;"
        >
          <span>${escapeHtml(t.label)}</span>
          <span class="addon-price">+${formatINR(t.extra)}</span>
        </button>
      `
      )
      .join("");

    const stepsHtml = orderSteps
      .map(
        (s, idx) => `
        <article class="step-card reveal" style="--reveal-delay:${idx * 60}ms;">
          <span class="step-num">${s.num}</span>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.text)}</p>
        </article>
      `
      )
      .join("");

    const occasionOptsHtml = occasionOptions
      .map(
        (opt) => `<option value="${escapeHtml(opt)}" ${opt === preOccasion ? "selected" : ""}>${escapeHtml(opt)}</option>`
      )
      .join("");

    const themeOptsHtml = themeOptions
      .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
      .join("");

    const tierOptsHtml = photoTiers
      .map(
        (t) =>
          `<option value="${t.id}" ${t.id === selectedTierId ? "selected" : ""}>${escapeHtml(t.label)}${t.extra > 0 ? ` (+${formatINR(t.extra)})` : ""}</option>`
      )
      .join("");

    return `
      <div class="page-view">
        <!-- Header -->
        <section class="section" style="padding-bottom:46px;">
          <div class="container">
            <div class="section-header reveal" style="margin-bottom:46px;">
              <span class="eyebrow eyebrow-gold">${I.crown} Transparent Pricing</span>
              <h1 class="section-title">Packages &amp; <span class="gradient-text">Order Your Website</span></h1>
              <p class="section-subtitle">
                Everything you need to create a breathtaking personalized surprise website — no hidden fees, designed uniquely around your story.
              </p>
            </div>

            <!-- Pricing Cards -->
            <div class="pricing-grid">
              <!-- Main Featured Package -->
              <article class="package-featured-card reveal">
                <span class="package-badge">${I.sparkles} Most Popular Choice</span>
                <h2 class="package-name">MEMORA POPULAR PACKAGE</h2>
                <div class="package-price-row">
                  <span class="package-price">₹699</span>
                  <span class="package-price-note">one-time base package</span>
                </div>
                <p style="margin:0;color:var(--text-secondary);font-size:0.95rem;">
                  A complete, uniquely styled surprise website crafted around your memories, photos, words, and optional background music.
                </p>
                <ul class="package-list">
                  ${featuresHtml}
                </ul>
                <div style="display:flex;flex-wrap:wrap;gap:12px;">
                  <button type="button" id="scroll-to-order-btn" class="btn btn-primary btn-lg">
                    ${I.sparkles} Start Your Order Enquiry
                  </button>
                  <a href="#/sample" class="btn btn-outline btn-lg">Preview Sample</a>
                </div>
              </article>

              <!-- Extra Photo Pricing -->
              <aside class="glass-card addon-card reveal" style="--reveal-delay:100ms;">
                <h3>Extra Photo Pricing</h3>
                <p class="addon-note">
                  Extra photo prices below are <strong>additional charges on top of the ₹699 base package</strong>. Click a tier to calculate your estimate:
                </p>
                <div class="addon-table">
                  <button
                    type="button"
                    class="addon-row ${selectedTierId === "1-10" ? "is-selected" : ""}"
                    data-select-tier="1-10"
                    style="width:100%;text-align:left;"
                  >
                    <span>Up to 10 photos</span>
                    <span class="addon-price" style="color:#96f9c7;">Included</span>
                  </button>
                  ${addonRowsHtml}
                </div>

                <div class="estimate-box">
                  <div>
                    <span style="display:block;">Estimated Total</span>
                    <span id="calc-breakdown" style="font-size:0.78rem;color:var(--gold-soft);">
                      ₹699 base${tier.extra > 0 ? ` + ${formatINR(tier.extra)} extra photos` : ""}
                    </span>
                  </div>
                  <strong id="calc-total">${formatINR(total)}</strong>
                </div>

                <p style="margin:14px 0 0;font-size:0.8rem;color:var(--text-muted);">
                  Need more than 40 photos? Mention it in the enquiry form or on WhatsApp for a friendly custom quote.
                </p>
              </aside>
            </div>
          </div>
        </section>

        <!-- How To Order -->
        <section class="section-tight">
          <div class="container">
            <div class="section-header reveal" style="margin-bottom:40px;">
              <span class="eyebrow">${I.sparkles} Simple Process</span>
              <h2 class="section-title">How To <span class="gradient-text">Order</span></h2>
              <p class="section-subtitle">Five smooth steps from idea to an unforgettable shareable link.</p>
            </div>
            <div class="steps-grid">
              ${stepsHtml}
            </div>
          </div>
        </section>

        <!-- Order Enquiry Form + WhatsApp Direct -->
        <section class="section" id="order-form-section">
          <div class="container order-layout">
            <div class="glass-card order-form-card reveal">
              <span class="eyebrow eyebrow-pink">${I.send} Order Enquiry</span>
              <h2 style="margin:0 0 8px;font-family:var(--font-serif);font-size:2.1rem;">Tell Us About Your Surprise</h2>
              <p style="margin:0 0 26px;color:var(--text-secondary);font-size:0.94rem;">
                Complete the enquiry form below. Submitting will prepare a pre-filled WhatsApp message so you can send it directly to MEMORA with zero hassle.
              </p>

              <form id="order-enquiry-form" novalidate>
                <div class="form-grid">
                  <div class="form-field">
                    <label for="ord-name">Customer Name *</label>
                    <input id="ord-name" class="form-control" type="text" placeholder="Your full name" required />
                    <span class="form-error" id="err-name"></span>
                  </div>

                  <div class="form-field">
                    <label for="ord-contact">Contact Details (Phone / WhatsApp / Email) *</label>
                    <input id="ord-contact" class="form-control" type="text" placeholder="e.g., 98765 43210 or email" required />
                    <span class="form-error" id="err-contact"></span>
                  </div>

                  <div class="form-field">
                    <label for="ord-occasion">Occasion *</label>
                    <select id="ord-occasion" class="form-control" required>
                      <option value="">Select an occasion…</option>
                      ${occasionOptsHtml}
                    </select>
                    <span class="form-error" id="err-occasion"></span>
                  </div>

                  <div class="form-field">
                    <label for="ord-theme">Preferred Website Theme *</label>
                    <select id="ord-theme" class="form-control" required>
                      <option value="">Choose a style direction…</option>
                      ${themeOptsHtml}
                    </select>
                    <span class="form-error" id="err-theme"></span>
                  </div>

                  <div class="form-field form-field-full">
                    <label for="ord-photos">Number of Photos *</label>
                    <select id="ord-photos" class="form-control" required>
                      ${tierOptsHtml}
                    </select>
                    <span style="font-size:0.8rem;color:var(--gold-soft);" id="form-price-hint">
                      Estimated package total: ${formatINR(total)} (₹699 base${tier.extra > 0 ? ` + ${formatINR(tier.extra)} extra photos` : ""})
                    </span>
                  </div>

                  <div class="form-field form-field-full">
                    <label for="ord-notes">Special Requirements (Optional)</label>
                    <textarea id="ord-notes" class="form-control" placeholder="Tell us about colors, favorite songs, target surprise date, >40 photos, or anything special you imagine…"></textarea>
                  </div>

                  <div class="form-field form-field-full">
                    <label class="checkbox-row" for="ord-privacy">
                      <input id="ord-privacy" type="checkbox" />
                      <span>I’m interested in the <strong>optional password protection</strong> privacy feature for my website.</span>
                    </label>
                  </div>
                </div>

                <button type="submit" class="btn btn-whatsapp btn-lg btn-full" style="margin-top:22px;">
                  ${I.messageCircle}
                  Open Pre-Filled WhatsApp Enquiry
                </button>
                <p class="form-submit-note">
                  This opens WhatsApp (wa.me/918300955332) with your enquiry ready to review. Nothing is ordered until you press Send in WhatsApp.
                </p>
              </form>

              <div id="wa-handoff-box" class="wa-handoff-box" hidden aria-live="polite">
                <h4>WhatsApp Enquiry Prepared</h4>
                <p id="wa-handoff-status">
                  We requested WhatsApp to open in a new tab with your pre-filled enquiry. Please press <strong>Send</strong> inside WhatsApp to complete your message — if your browser blocked the pop-up, use the direct link or copy button below.
                </p>
                <div class="wa-handoff-actions">
                  <a id="wa-direct-anchor" href="${brand.whatsappBaseUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
                    ${I.messageCircle} Open WhatsApp Directly
                  </a>
                  <button type="button" id="wa-copy-btn" class="btn btn-outline btn-sm">
                    ${I.copy} Copy Enquiry Message
                  </button>
                </div>
              </div>
            </div>

            <!-- Right Column: WhatsApp Contact & Reassurance -->
            <aside class="glass-card order-side-card reveal" style="--reveal-delay:120ms;">
              <div class="wa-direct-card">
                <span class="eyebrow" style="margin-bottom:10px;border-color:rgba(75,227,164,0.35);color:#9df8cc;">Direct Studio Line</span>
                <h3 style="margin:0;font-family:var(--font-serif);font-size:1.75rem;">Prefer to Chat First?</h3>
                <p style="margin:8px 0 0;font-size:0.9rem;color:var(--text-secondary);">
                  Message us directly on WhatsApp for questions, theme suggestions, or custom ideas.
                </p>
                <div class="wa-direct-number">${brand.whatsappDisplay}</div>
                <a
                  href="${brand.whatsappBaseUrl}?text=${encodeURIComponent("Hi MEMORA, I have a question about creating a personalized surprise website!")}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-whatsapp btn-full"
                >
                  ${I.messageCircle} Chat on WhatsApp
                </a>
              </div>

              <div style="padding:4px 4px 0;">
                <h4 style="margin:0 0 12px;font-size:0.86rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--lavender-soft);">Included With Every Order</h4>
                <ul class="privacy-points" style="margin-top:0;">
                  <li>${I.check}<span>Unique design built around your story</span></li>
                  <li>${I.check}<span>One free revision before final handoff</span></li>
                  <li>${I.check}<span>Private handling of your photos &amp; messages</span></li>
                  <li>${I.check}<span>Individual shareable mobile-ready link</span></li>
                </ul>
              </div>

              <a href="#/details" class="btn btn-outline btn-full">Read All Details &amp; FAQs</a>
            </aside>
          </div>
        </section>
      </div>
    `;
  }

  function syncPricingUI(tierId) {
    selectedTierId = tierId;
    const tier = getTier(tierId);
    const total = brand.basePrice + tier.extra;
    const breakdownText = `₹699 base${tier.extra > 0 ? ` + ${formatINR(tier.extra)} extra photos` : ""}`;

    const totalEl = document.getElementById("calc-total");
    const bdEl = document.getElementById("calc-breakdown");
    const hintEl = document.getElementById("form-price-hint");
    const selectEl = document.getElementById("ord-photos");

    if (totalEl) totalEl.textContent = formatINR(total);
    if (bdEl) bdEl.textContent = breakdownText;
    if (hintEl) hintEl.textContent = `Estimated package total: ${formatINR(total)} (${breakdownText})`;
    if (selectEl && selectEl.value !== tierId) selectEl.value = tierId;

    document.querySelectorAll("[data-select-tier]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-select-tier") === tierId);
    });
  }

  function mount() {
    const scrollBtn = document.getElementById("scroll-to-order-btn");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", () => {
        document.getElementById("order-form-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    document.querySelectorAll("[data-select-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncPricingUI(btn.getAttribute("data-select-tier"));
      });
    });

    const photoSelect = document.getElementById("ord-photos");
    if (photoSelect) {
      photoSelect.addEventListener("change", () => {
        syncPricingUI(photoSelect.value);
      });
    }

    // Order Form Validation & Honest WhatsApp Handoff
    const form = document.getElementById("order-enquiry-form");
    const handoffBox = document.getElementById("wa-handoff-box");
    const directAnchor = document.getElementById("wa-direct-anchor");
    const copyBtn = document.getElementById("wa-copy-btn");
    const statusText = document.getElementById("wa-handoff-status");
    let lastPreparedMessage = "";

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (lastPreparedMessage) copyText(lastPreparedMessage);
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const nameEl = document.getElementById("ord-name");
        const contactEl = document.getElementById("ord-contact");
        const occasionEl = document.getElementById("ord-occasion");
        const themeEl = document.getElementById("ord-theme");
        const photosEl = document.getElementById("ord-photos");
        const notesEl = document.getElementById("ord-notes");
        const privacyEl = document.getElementById("ord-privacy");

        const values = {
          name: (nameEl?.value || "").trim(),
          contact: (contactEl?.value || "").trim(),
          occasion: occasionEl?.value || "",
          theme: themeEl?.value || "",
          notes: (notesEl?.value || "").trim(),
          passwordProtection: Boolean(privacyEl?.checked)
        };

        // Clear errors
        ["name", "contact", "occasion", "theme"].forEach((k) => {
          const el = document.getElementById(`err-${k}`);
          if (el) el.textContent = "";
        });

        let valid = true;
        if (values.name.length < 2) {
          document.getElementById("err-name").textContent = "Please enter your name.";
          valid = false;
        }
        if (values.contact.length < 5) {
          document.getElementById("err-contact").textContent = "Please provide a valid phone, WhatsApp, or email.";
          valid = false;
        }
        if (!values.occasion) {
          document.getElementById("err-occasion").textContent = "Please select an occasion.";
          valid = false;
        }
        if (!values.theme) {
          document.getElementById("err-theme").textContent = "Please pick a preferred theme.";
          valid = false;
        }

        if (!valid) {
          showToast("Please complete the highlighted required fields.");
          return;
        }

        const tier = getTier(photosEl?.value || "1-10");
        const total = brand.basePrice + tier.extra;
        const message = buildWhatsAppMessage(values, tier, total);
        lastPreparedMessage = message;

        const waUrl = `${brand.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
        if (directAnchor) directAnchor.href = waUrl;

        let opened = null;
        try {
          opened = window.open(waUrl, "_blank", "noopener,noreferrer");
        } catch {
          opened = null;
        }

        if (handoffBox) {
          handoffBox.hidden = false;
          if (statusText) {
            statusText.innerHTML = opened
              ? `We opened a new tab to WhatsApp with your pre-filled enquiry. <strong>Your enquiry has not been submitted until you press Send inside WhatsApp.</strong>`
              : `Your browser prevented WhatsApp from opening automatically. <strong>Your enquiry has not been sent yet</strong> — click <em>Open WhatsApp Directly</em> below or copy the message to paste in WhatsApp.`;
          }
          handoffBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        showToast(opened ? "WhatsApp opened — press Send to finish!" : "Use the direct button below to open WhatsApp.");
      });
    }
  }

  return { render, mount };
})();
